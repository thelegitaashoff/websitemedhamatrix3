import React, { useEffect, useRef, useState } from "react";
import AgoraRTC, {
  IAgoraRTCClient,
  ILocalAudioTrack,
  ILocalVideoTrack,
  IAgoraRTCRemoteUser,
} from "agora-rtc-sdk-ng";

// Get env vars safely - handles both dev and production
const getEnvVar = (key: string, fallback: string = ""): string => {
  try {
    const env = import.meta.env as Record<string, string>;
    return env[key] || fallback;
  } catch {
    return fallback;
  }
};

let AGORA_APP_ID = getEnvVar("VITE_AGORA_APP_ID", "");
const TOKEN_SERVER = getEnvVar("VITE_TOKEN_SERVER", window.location.origin);
const CHANNEL_NAME = "Test";

let client: IAgoraRTCClient | null = null;

const initializeClient = () => {
  if (!client) {
    client = AgoraRTC.createClient({
      mode: "rtc",
      codec: "vp8",
    });
  }
  return client;
};

const username = "User-" + Math.floor(Math.random() * 1000);

const VideoCall: React.FC = () => {
  const localVideoRef = useRef<HTMLDivElement>(null);

  const [joined, setJoined] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenOn, setScreenOn] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState<IAgoraRTCRemoteUser[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appId, setAppId] = useState<string>("");

  const localAudioTrack = useRef<ILocalAudioTrack | null>(null);
  const localVideoTrack = useRef<ILocalVideoTrack | null>(null);
  const screenTrack = useRef<ILocalVideoTrack | null>(null);
  const timerRef = useRef<any>(null);
  const clientRef = useRef<IAgoraRTCClient | null>(null);

  // Initialize and fetch config on component mount
  useEffect(() => {
    const initializeComponent = async () => {
      clientRef.current = initializeClient();
      
      // Try to fetch App ID from server first (production)
      try {
        const configRes = await fetch(`${TOKEN_SERVER}/api/config`);
        if (configRes.ok) {
          const config = await configRes.json();
          if (config.agoraAppId) {
            setAppId(config.agoraAppId);
            AGORA_APP_ID = config.agoraAppId;
            return;
          }
        }
      } catch (err) {
        console.warn("Could not fetch config from server:", err);
      }
      
      // Fall back to environment variable (development)
      const envAppId = AGORA_APP_ID || "";
      if (envAppId) {
        setAppId(envAppId);
      }
    };
    
    initializeComponent();
  }, []);

  // ---------------- TOKEN API ----------------
  const fetchToken = async (): Promise<string> => {
    try {
      const res = await fetch(
        `${TOKEN_SERVER}/api/agora-token?channelName=${CHANNEL_NAME}`
      );
      if (!res.ok) {
        throw new Error(`Token fetch failed with status ${res.status}`);
      }
      const data = await res.json();
      if (!data.token) {
        throw new Error("No token received from server");
      }
      return data.token;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch token";
      setError(message);
      throw err;
    }
  };

  // ---------------- JOIN ----------------
  const joinCall = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!appId) {
        throw new Error("Agora App ID not configured - check server and environment");
      }

      if (!clientRef.current) {
        clientRef.current = initializeClient();
      }

      const token = await fetchToken();
      await clientRef.current.join(appId, CHANNEL_NAME, token, null);

      localAudioTrack.current = await AgoraRTC.createMicrophoneAudioTrack();
      localVideoTrack.current = await AgoraRTC.createCameraVideoTrack();

      if (localVideoRef.current) {
        await localVideoTrack.current.play(localVideoRef.current);
      }

      await clientRef.current.publish([
        localAudioTrack.current,
        localVideoTrack.current,
      ]);

      clientRef.current.on("user-published", async (user, mediaType) => {
        await clientRef.current!.subscribe(user, mediaType);
        setRemoteUsers([...clientRef.current!.remoteUsers]);
      });

      clientRef.current.on("user-left", () => {
        setRemoteUsers([...clientRef.current!.remoteUsers]);
      });

      clientRef.current.on("connection-state-change", (curState) => {
        if (curState === "DISCONNECTED") {
          leaveCall();
        }
      });

      timerRef.current = setInterval(() => {
        setSeconds((s: number) => s + 1);
      }, 1000);

      setJoined(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to join call";
      setError(message);
      console.error("Join error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ---------------- LEAVE ----------------
  const leaveCall = async () => {
    try {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      localAudioTrack.current?.close();
      localVideoTrack.current?.close();
      screenTrack.current?.close();

      if (clientRef.current) {
        await clientRef.current.leave();
      }

      setRemoteUsers([]);
      setSeconds(0);
      setJoined(false);
      setScreenOn(false);
      setError(null);
    } catch (err) {
      console.error("Leave error:", err);
    }
  };

  // ---------------- CONTROLS ----------------
  const toggleMic = async () => {
    if (!localAudioTrack.current) return;
    await localAudioTrack.current.setEnabled(!micOn);
    setMicOn(!micOn);
  };

  const toggleCamera = async () => {
    if (!localVideoTrack.current) return;
    await localVideoTrack.current.setEnabled(!camOn);
    setCamOn(!camOn);
  };

  const toggleScreen = async () => {
    if (!clientRef.current) return;

    if (!screenOn) {
      const screenTrackResult = (await AgoraRTC.createScreenVideoTrack(
        { encoderConfig: "1080p_1" },
        "auto"
      )) as any;

      const track = Array.isArray(screenTrackResult)
        ? screenTrackResult[0]
        : screenTrackResult;

      screenTrack.current = track;

      await clientRef.current.unpublish(localVideoTrack.current!);
      await clientRef.current.publish(track);

      setScreenOn(true);
    } else {
      if (!screenTrack.current) return;

      await clientRef.current.unpublish(screenTrack.current);
      screenTrack.current.close();

      await clientRef.current.publish(localVideoTrack.current!);
      screenTrack.current = null;

      setScreenOn(false);
    }
  };

  // ---------------- TIMER FORMAT ----------------
  const formatTime = () => {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="font-bold text-xl">Agora Video Call</h1>
        {joined && <span className="text-sm">⏱ {formatTime()}</span>}
      </div>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded mb-4">
          <p className="text-sm font-semibold">Error: {error}</p>
        </div>
      )}

      <div className="flex gap-2 mb-4 flex-wrap">
        {!joined ? (
          <button
            onClick={joinCall}
            disabled={loading}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 rounded font-semibold"
          >
            {loading ? "Joining..." : "Join"}
          </button>
        ) : (
          <>
            <button onClick={leaveCall} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded font-semibold">
              Leave
            </button>
            <button onClick={toggleMic} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded font-semibold">
              {micOn ? "🔊 Mute" : "🔇 Unmute"}
            </button>
            <button onClick={toggleCamera} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded font-semibold">
              {camOn ? "📹 Off" : "📹 On"}
            </button>
            <button onClick={toggleScreen} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold">
              {screenOn ? "⛔ Stop" : "🖥️ Share"}
            </button>
          </>
        )}
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <VideoTile name={`${username} (You)`} innerRef={localVideoRef} />
        {remoteUsers.map((user) => (
          <RemoteTile key={user.uid} user={user} />
        ))}
      </div>
    </div>
  );
};

export default VideoCall;

// ---------------- UI COMPONENTS ----------------

const VideoTile = ({
  name,
  innerRef,
}: {
  name: string;
  innerRef: React.RefObject<HTMLDivElement>;
}) => (
  <div className="relative bg-black rounded-xl h-60 overflow-hidden">
    <div ref={innerRef} className="w-full h-full" />
    <span className="absolute bottom-1 left-1 bg-black/70 px-2 py-1 text-xs rounded">
      {name}
    </span>
  </div>
);

const RemoteTile: React.FC<{ user: IAgoraRTCRemoteUser }> = ({ user }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user.videoTrack && ref.current) {
      user.videoTrack.play(ref.current);
    }
  }, [user]);

  return (
    <div className="relative bg-black rounded-xl h-60 overflow-hidden">
      <div ref={ref} className="w-full h-full" />
      <span className="absolute bottom-1 left-1 bg-black/70 px-2 py-1 text-xs rounded">
        User {user.uid}
      </span>
    </div>
  );
};
