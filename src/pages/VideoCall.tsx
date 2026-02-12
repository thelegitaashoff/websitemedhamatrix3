import React, { useEffect, useRef, useState } from "react";
import AgoraRTC, {
  IAgoraRTCClient,
  ILocalAudioTrack,
  ILocalVideoTrack,
  IAgoraRTCRemoteUser,
} from "agora-rtc-sdk-ng";
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  ScreenShare,
  ScreenShareOff,
  MessageSquare,
  PhoneOff,
} from "lucide-react";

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
  const previewVideoRef = useRef<HTMLDivElement>(null);
  const mainVideoRef = useRef<HTMLDivElement>(null);
  const mainTrackRef = useRef<any>(null);

  const [joined, setJoined] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenOn, setScreenOn] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState<IAgoraRTCRemoteUser[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appId, setAppId] = useState<string>("");
  const [previewing, setPreviewing] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<
    { id: string; text: string; fromSelf: boolean }[]
  >([]);
  const [remoteScreenUser, setRemoteScreenUser] = useState<IAgoraRTCRemoteUser | null>(null);

  const localAudioTrack = useRef<ILocalAudioTrack | null>(null);
  const localVideoTrack = useRef<ILocalVideoTrack | null>(null);
  const previewAudioTrack = useRef<ILocalAudioTrack | null>(null);
  const previewVideoTrack = useRef<ILocalVideoTrack | null>(null);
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

  const startPreview = async () => {
    if (previewing || previewVideoTrack.current || previewAudioTrack.current) return;
    try {
      setError(null);
      setPreviewing(true);
      const [micTrack, camTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
      previewAudioTrack.current = micTrack;
      previewVideoTrack.current = camTrack;
      if (previewVideoRef.current) {
        camTrack.play(previewVideoRef.current);
      }
      await micTrack.setEnabled(micOn);
      await camTrack.setEnabled(camOn);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to start preview";
      setError(message);
      setPreviewing(false);
    }
  };

  const stopPreview = () => {
    if (previewVideoTrack.current) {
      previewVideoTrack.current.stop();
      previewVideoTrack.current.close();
      previewVideoTrack.current = null;
    }
    if (previewAudioTrack.current) {
      previewAudioTrack.current.close();
      previewAudioTrack.current = null;
    }
    setPreviewing(false);
  };

  // Start/stop preview for pre-join
  useEffect(() => {
    if (!joined) {
      startPreview();
    } else {
      stopPreview();
    }

    return () => {
      stopPreview();
    };
  }, [joined]);

  // Wire Agora event handlers once
  useEffect(() => {
    if (!clientRef.current) {
      clientRef.current = initializeClient();
    }

    const clientInstance = clientRef.current;
    if (!clientInstance) return;

    const handleUserPublished = async (user: IAgoraRTCRemoteUser, mediaType: "audio" | "video") => {
      try {
        await clientInstance.subscribe(user, mediaType);
        if (mediaType === "audio" && user.audioTrack) {
          user.audioTrack.play();
        }
        if (mediaType === "video" && user.videoTrack) {
          const label = user.videoTrack
            .getMediaStreamTrack?.()
            ?.label?.toLowerCase?.() || "";
          const isScreen =
            label.includes("screen") ||
            label.includes("window") ||
            label.includes("tab") ||
            label.includes("share");
          if (isScreen) {
            setRemoteScreenUser(user);
          }
        }
        setRemoteUsers([...clientInstance.remoteUsers]);
      } catch (err) {
        console.error("Subscribe error:", err);
      }
    };

    const handleUserUnpublished = (user: IAgoraRTCRemoteUser) => {
      setRemoteScreenUser((current) =>
        current && current.uid === user.uid ? null : current
      );
      setRemoteUsers([...clientInstance.remoteUsers]);
    };

    const handleUserLeft = (user: IAgoraRTCRemoteUser) => {
      setRemoteScreenUser((current) =>
        current && current.uid === user.uid ? null : current
      );
      setRemoteUsers([...clientInstance.remoteUsers]);
    };

    const handleConnectionChange = (curState: string, prevState: string) => {
      if (curState === "DISCONNECTED") {
        console.warn(`Agora disconnected from ${prevState}`);
      }
    };

    clientInstance.on("user-published", handleUserPublished);
    clientInstance.on("user-unpublished", handleUserUnpublished);
    clientInstance.on("user-left", handleUserLeft);
    clientInstance.on("connection-state-change", handleConnectionChange);

    return () => {
      clientInstance.off("user-published", handleUserPublished);
      clientInstance.off("user-unpublished", handleUserUnpublished);
      clientInstance.off("user-left", handleUserLeft);
      clientInstance.off("connection-state-change", handleConnectionChange);
    };
  }, []);

  // ---------------- TOKEN API ----------------
  const fetchToken = async (): Promise<string> => {
    try {
      const res = await fetch(`${TOKEN_SERVER}/api/agora-token?channelName=${CHANNEL_NAME}`);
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

      const desiredMicOn = micOn;
      const desiredCamOn = camOn;

      const token = await fetchToken();
      await clientRef.current.join(appId, CHANNEL_NAME, token, null);

      if (previewAudioTrack.current) {
        localAudioTrack.current = previewAudioTrack.current;
      } else {
        localAudioTrack.current = await AgoraRTC.createMicrophoneAudioTrack();
      }

      if (previewVideoTrack.current) {
        previewVideoTrack.current.stop();
        localVideoTrack.current = previewVideoTrack.current;
      } else {
        localVideoTrack.current = await AgoraRTC.createCameraVideoTrack();
      }

      if (localVideoRef.current) {
        await localVideoTrack.current.play(localVideoRef.current);
      }

      await localAudioTrack.current?.setEnabled(true);
      await localVideoTrack.current?.setEnabled(true);

      await clientRef.current.publish([
        localAudioTrack.current,
        localVideoTrack.current,
      ]);

      timerRef.current = setInterval(() => {
        setSeconds((s: number) => s + 1);
      }, 1000);

      if (!desiredMicOn) {
        await localAudioTrack.current?.setEnabled(false);
      }
      if (!desiredCamOn) {
        await localVideoTrack.current?.setEnabled(false);
      }

      previewAudioTrack.current = null;
      previewVideoTrack.current = null;
      setPreviewing(false);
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
      previewAudioTrack.current = null;
      previewVideoTrack.current = null;

      if (clientRef.current) {
        await clientRef.current.leave();
      }

      setRemoteUsers([]);
      setRemoteScreenUser(null);
      setSeconds(0);
      setJoined(false);
      setScreenOn(false);
      setError(null);
      setPreviewing(false);
      if (mainTrackRef.current) {
        try {
          mainTrackRef.current.stop();
        } catch {
          // no-op
        }
        mainTrackRef.current = null;
      }
    } catch (err) {
      console.error("Leave error:", err);
    }
  };

  // ---------------- CONTROLS ----------------
  const toggleMic = async () => {
    const track = joined ? localAudioTrack.current : previewAudioTrack.current;
    if (!track) return;
    await track.setEnabled(!micOn);
    setMicOn(!micOn);
  };

  const toggleCamera = async () => {
    const track = joined ? localVideoTrack.current : previewVideoTrack.current;
    if (!track) return;
    await track.setEnabled(!camOn);
    setCamOn(!camOn);
  };

  const toggleScreen = async () => {
    if (!clientRef.current) return;

    try {
      if (!screenOn) {
        const screenTrackResult = (await AgoraRTC.createScreenVideoTrack(
          { encoderConfig: "1080p_1" },
          "auto"
        )) as any;

        const track = Array.isArray(screenTrackResult)
          ? screenTrackResult[0]
          : screenTrackResult;

        screenTrack.current = track;

        // If user stops sharing from the browser UI, reset state and republish camera
        track.on?.("track-ended", async () => {
          try {
            if (!clientRef.current) return;
            await clientRef.current.unpublish(track);
            track.close();
            if (localVideoTrack.current) {
              await clientRef.current.publish(localVideoTrack.current);
            }
            screenTrack.current = null;
            setScreenOn(false);
          } catch (err) {
            console.error("Screen share ended handler error:", err);
          }
        });

        if (localVideoTrack.current) {
          await clientRef.current.unpublish(localVideoTrack.current);
        }
        await clientRef.current.publish(track);

        setScreenOn(true);
      } else {
        if (!screenTrack.current) return;

        await clientRef.current.unpublish(screenTrack.current);
        screenTrack.current.close();

        if (localVideoTrack.current) {
          await clientRef.current.publish(localVideoTrack.current);
        }
        screenTrack.current = null;
        setScreenOn(false);
      }
    } catch (error) {
      console.error("Screen share error:", error);
      setError("Failed to share screen");
    }
  };

  // ---------------- TIMER FORMAT ----------------
  const formatTime = () => {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  // Main display track (screen share)
  useEffect(() => {
    const track =
      (screenOn && screenTrack.current) ||
      remoteScreenUser?.videoTrack ||
      null;

    if (!track) {
      if (mainTrackRef.current) {
        try {
          mainTrackRef.current.stop();
        } catch {
          // no-op
        }
        mainTrackRef.current = null;
      }
      return;
    }

    if (mainTrackRef.current && mainTrackRef.current !== track) {
      try {
        mainTrackRef.current.stop();
      } catch {
        // no-op
      }
    }

    if (mainVideoRef.current) {
      track.play(mainVideoRef.current);
      mainTrackRef.current = track;
    }
  }, [screenOn, remoteScreenUser?.uid, remoteScreenUser?.videoTrack]);

  const screenActive = screenOn || !!remoteScreenUser;
  const sideUsers = remoteUsers.filter(
    (user) => user.uid !== remoteScreenUser?.uid
  );
  const primarySideUsers = sideUsers.slice(0, screenActive ? 2 : 3);
  const extraUsers = sideUsers.slice(screenActive ? 2 : 3);
  const mainScreenName = screenOn
    ? `${username} Screen`
    : remoteScreenUser
    ? "User Screen"
    : "";

  return (
    <div className="min-h-screen bg-[#2f3439] pb-28 text-slate-100">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-100">
              MedhaMatrix Meeting
            </h1>
            <p className="text-xs text-slate-400">Channel: {CHANNEL_NAME}</p>
          </div>
          {joined && (
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200">
              Live - {formatTime()}
            </span>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-100">
            <p className="text-sm font-semibold">Error: {error}</p>
          </div>
        )}

        {!joined ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-2xl border border-white/10 bg-[#3a3f45] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-100">Camera preview</h2>
                <span className="text-xs text-slate-400">
                  {previewing ? "Preview on" : "Preview off"}
                </span>
              </div>
              <div className="relative h-80 overflow-hidden rounded-xl bg-slate-900">
                <div ref={previewVideoRef} className="h-full w-full" />
                <div className="absolute inset-x-3 bottom-3">
                  <span className="rounded-md bg-black/60 px-2 py-1 text-[11px] text-slate-100">
                    {username} - Preview
                  </span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  onClick={toggleMic}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/10 text-slate-100 transition hover:bg-white/20"
                  aria-label={micOn ? "Mute mic" : "Unmute mic"}
                >
                  {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  <span className="sr-only">Microphone</span>
                </button>
                <button
                  onClick={toggleCamera}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/10 text-slate-100 transition hover:bg-white/20"
                  aria-label={camOn ? "Turn camera off" : "Turn camera on"}
                >
                  {camOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
                  <span className="sr-only">Camera</span>
                </button>
                <button
                  onClick={startPreview}
                  disabled={previewing}
                  className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                >
                  {previewing ? "Preview on" : "Enable preview"}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#3a3f45] p-6">
              <h2 className="text-base font-semibold text-slate-100">Ready to join?</h2>
              <p className="mt-2 text-sm text-slate-400">
                Check your mic and camera. When you are ready, enter the room.
              </p>
              <div className="mt-6 space-y-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300">
                  Tip: Keep your mic muted until you speak.
                </div>
                <button
                  onClick={joinCall}
                  disabled={loading}
                  className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                >
                  {loading ? "Joining..." : "Join now"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {screenActive ? (
              <div
                className={`grid gap-3 ${
                  chatOpen ? "lg:grid-cols-[1fr_2fr_1fr]" : "lg:grid-cols-[1fr_2fr]"
                }`}
              >
                <div className="grid gap-3">
                  <VideoTile
                    size="small"
                    name={`${username} (You)`}
                    innerRef={localVideoRef}
                    highlight={camOn}
                  />
                  {primarySideUsers.map((user) => (
                    <RemoteTile key={user.uid} user={user} size="small" />
                  ))}
                </div>
                <div className="flex items-center justify-center">
                  <VideoTile
                    size="large"
                    name={mainScreenName}
                    innerRef={mainVideoRef}
                    square={false}
                  />
                </div>
                {chatOpen && (
                  <div className="flex h-full flex-col rounded-xl bg-white text-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                      <span className="text-sm font-semibold">Chat</span>
                      <button
                        onClick={() => setChatOpen(false)}
                        className="rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-100"
                      >
                        Close
                      </button>
                    </div>
                    <div className="flex-1 space-y-3 overflow-auto px-4 py-3 text-xs text-slate-700">
                      {chatMessages.length === 0 ? (
                        <div className="text-center text-slate-400">No messages yet</div>
                      ) : (
                        chatMessages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`w-fit rounded-full px-3 py-2 ${
                              msg.fromSelf ? "ml-auto bg-indigo-100" : "bg-slate-100"
                            }`}
                          >
                            {msg.text}
                          </div>
                        ))
                      )}
                    </div>
                    <div className="border-t border-slate-200 p-3">
                      <form
                        className="flex items-center gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const trimmed = chatInput.trim();
                          if (!trimmed) return;
                          setChatMessages((prev) => [
                            ...prev,
                            {
                              id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                              text: trimmed,
                              fromSelf: true,
                            },
                          ]);
                          setChatInput("");
                        }}
                      >
                        <input
                          placeholder="Type here..."
                          className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-xs"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                        />
                        <button
                          type="submit"
                          className="h-9 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white"
                        >
                          Send
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`grid gap-3 ${
                  chatOpen ? "lg:grid-cols-[1fr_1fr_1fr]" : "lg:grid-cols-[1fr_1fr]"
                }`}
              >
                <VideoTile
                  size="small"
                  name={`${username} (You)`}
                  innerRef={localVideoRef}
                  highlight={camOn}
                />
                <div className="grid gap-3">
                  {primarySideUsers.map((user) => (
                    <RemoteTile key={user.uid} user={user} size="small" />
                  ))}
                </div>
                {chatOpen && (
                  <div className="flex h-full flex-col rounded-xl bg-white text-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                      <span className="text-sm font-semibold">Chat</span>
                      <button
                        onClick={() => setChatOpen(false)}
                        className="rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-100"
                      >
                        Close
                      </button>
                    </div>
                    <div className="flex-1 space-y-3 overflow-auto px-4 py-3 text-xs text-slate-700">
                      {chatMessages.length === 0 ? (
                        <div className="text-center text-slate-400">No messages yet</div>
                      ) : (
                        chatMessages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`w-fit rounded-full px-3 py-2 ${
                              msg.fromSelf ? "ml-auto bg-indigo-100" : "bg-slate-100"
                            }`}
                          >
                            {msg.text}
                          </div>
                        ))
                      )}
                    </div>
                    <div className="border-t border-slate-200 p-3">
                      <form
                        className="flex items-center gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const trimmed = chatInput.trim();
                          if (!trimmed) return;
                          setChatMessages((prev) => [
                            ...prev,
                            {
                              id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                              text: trimmed,
                              fromSelf: true,
                            },
                          ]);
                          setChatInput("");
                        }}
                      >
                        <input
                          placeholder="Type here..."
                          className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-xs"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                        />
                        <button
                          type="submit"
                          className="h-9 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white"
                        >
                          Send
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {extraUsers.length > 0 && (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {extraUsers.map((user) => (
                  <RemoteTile key={user.uid} user={user} size="small" />
                ))}
              </div>
            )}

            <div className="fixed bottom-6 left-1/2 z-20 mx-auto flex -translate-x-1/2 items-center gap-4 rounded-full bg-[#1f2328] px-6 py-3 shadow-lg">
              <button
                onClick={toggleCamera}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2b2f34] text-slate-100"
                aria-label={camOn ? "Turn camera off" : "Turn camera on"}
              >
                {camOn ? <Camera className="h-5 w-5" /> : <CameraOff className="h-5 w-5" />}
                <span className="sr-only">Camera</span>
              </button>
              <button
                onClick={toggleMic}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2b2f34] text-slate-100"
                aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
              >
                {micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                <span className="sr-only">Microphone</span>
              </button>
              <button
                onClick={toggleScreen}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2b2f34] text-slate-100"
                aria-label={screenOn ? "Stop screen share" : "Share screen"}
              >
                {screenOn ? <ScreenShareOff className="h-5 w-5" /> : <ScreenShare className="h-5 w-5" />}
                <span className="sr-only">Screen share</span>
              </button>
              <button
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2b2f34] text-slate-100"
                aria-label="Open chat"
                onClick={() => setChatOpen((v) => !v)}
              >
                <MessageSquare className="h-5 w-5" />
                <span className="sr-only">Chat</span>
              </button>
              <button
                onClick={leaveCall}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-red-500 text-white"
                aria-label="Leave call"
              >
                <PhoneOff className="h-5 w-5" />
                <span className="sr-only">Leave</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoCall;

// ---------------- UI COMPONENTS ----------------

const VideoTile = ({
  name,
  innerRef,
  size = "small",
  square = true,
  highlight = false,
}: {
  name: string;
  innerRef: React.RefObject<HTMLDivElement>;
  size?: "small" | "large";
  square?: boolean;
  highlight?: boolean;
}) => (
  <div
    className={`relative overflow-hidden rounded-xl bg-[#3a3f45] ${
      square
        ? "aspect-square w-full"
        : size === "large"
        ? "h-72 w-full md:h-96"
        : "h-40 w-full md:h-48"
    } ${highlight ? "ring-2 ring-emerald-400/80 shadow-lg shadow-emerald-500/20" : ""}`}
  >
    <div ref={innerRef} className="h-full w-full" />
    <div className="absolute inset-x-3 bottom-3">
      <span className="rounded-md bg-black/60 px-2 py-1 text-[11px] text-slate-100">
        {name}
      </span>
    </div>
  </div>
);

const RemoteTile: React.FC<{
  user: IAgoraRTCRemoteUser;
  size?: "small" | "large";
  square?: boolean;
}> = ({ user, size = "small", square = true }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let previousTrack: any = null;
    if (user.videoTrack && ref.current) {
      if (previousTrack) {
        previousTrack.stop();
      }
      user.videoTrack.play(ref.current);
      previousTrack = user.videoTrack;
    }
    return () => {
      if (previousTrack) {
        previousTrack.stop();
      }
    };
  }, [user.videoTrack]);

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-[#3a3f45] ${
        square
          ? "aspect-square w-full"
          : size === "large"
          ? "h-72 w-full md:h-96"
          : "h-40 w-full md:h-48"
      }`}
    >
      <div ref={ref} className="h-full w-full" />
      <div className="absolute inset-x-3 bottom-3">
        <span className="rounded-md bg-black/60 px-2 py-1 text-[11px] text-slate-100">
          User
        </span>
      </div>
    </div>
  );
};
