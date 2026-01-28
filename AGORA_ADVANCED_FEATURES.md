# Advanced Agora Features

This file contains optional enhancements you can add to your video call system.

## 1. Call Recording (Server-Side)

Add to `server.cjs`:

```javascript
// Agora Cloud Recording
const recordCall = async (channelName) => {
  try {
    const response = await axios.post(
      `https://api.agora.io/v1/recording/resourceid`,
      {
        channel: channelName,
        uid: '0',
        clientRequest: {
          recordingConfig: {
            maxIdleTime: 30,
            streamTypes: 2, // 0=audio, 1=video, 2=both
            audioProfile: 1,
            channelProfile: 0,
            transcodingConfig: {
              width: 640,
              height: 480,
              bitrate: 500,
              fps: 15
            }
          }
        }
      },
      {
        auth: {
          username: AGORA_CUSTOMER_ID,
          password: AGORA_CUSTOMER_SECRET
        }
      }
    );
    return response.data.resourceId;
  } catch (error) {
    console.error('Recording error:', error);
  }
};

app.post('/api/recording/start', async (req, res) => {
  const { channelName } = req.body;
  try {
    const resourceId = await recordCall(channelName);
    res.json({ resourceId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

## 2. Enhanced Error Recovery

Add to VideoCall.tsx `useEffect`:

```typescript
useEffect(() => {
  const handleConnectionError = async (error) => {
    console.error('Connection error:', error);
    setError(`Connection error: ${error.message}`);
    
    // Auto-reconnect after 5 seconds
    setTimeout(() => {
      if (!joined) {
        console.log('Attempting to reconnect...');
        joinCall();
      }
    }, 5000);
  };

  client.on('error', handleConnectionError);

  return () => {
    client.off('error', handleConnectionError);
  };
}, []);
```

## 3. Network Quality Monitoring

Add to VideoCall.tsx:

```typescript
const [networkQuality, setNetworkQuality] = useState<string>('Good');

useEffect(() => {
  client.on('network-quality', (quality) => {
    // quality.downlinkNetworkQuality: 0-3 (0=unknown, 1=excellent, 3=poor)
    const qualityMap = ['Unknown', 'Excellent', 'Good', 'Poor'];
    setNetworkQuality(qualityMap[quality.downlinkNetworkQuality] || 'Unknown');
  });
}, []);

// Add to UI:
<div className="text-xs text-gray-400">
  Network: {networkQuality}
</div>
```

## 4. User Statistics (Bandwidth, FPS)

```typescript
const [stats, setStats] = useState({
  videoSend: 0,
  videoRecv: 0,
  audioSend: 0,
  audioRecv: 0
});

const updateStats = async () => {
  const stats = await client.getRemoteVideoStats();
  
  stats.forEach(stat => {
    setStats(prev => ({
      ...prev,
      videoRecv: stat.receivedBitrate || 0
    }));
  });
};

useEffect(() => {
  if (joined) {
    const statsInterval = setInterval(updateStats, 1000);
    return () => clearInterval(statsInterval);
  }
}, [joined]);
```

## 5. Add Chat Messaging

```typescript
// Create messageHandler.ts
import { IMicrophoneAudioTrack } from 'agora-rtc-sdk-ng';

export const sendMessage = async (client, message: string) => {
  try {
    // Using RTM (Realtime Messaging) - requires separate SDK
    // await rtmClient.publish({
    //   channelName: CHANNEL_NAME,
    //   text: message
    // });
  } catch (error) {
    console.error('Message send error:', error);
  }
};

// Install RTM SDK:
// npm install agora-rtm-sdk
```

## 6. Implement Waiting Room

```typescript
const [inWaitingRoom, setInWaitingRoom] = useState(false);

const joinWithApproval = async () => {
  setInWaitingRoom(true);
  
  // Send join request to server
  const response = await fetch('/api/call-request', {
    method: 'POST',
    body: JSON.stringify({
      userId: username,
      channelName: CHANNEL_NAME
    })
  });
  
  // Wait for admin approval before joining
  const { approved } = await response.json();
  if (approved) {
    setInWaitingRoom(false);
    joinCall();
  }
};
```

## 7. Add Virtual Background

Requires additional library:
```bash
npm install agora-virtual-background-extension
```

```typescript
import { VirtualBackgroundExtension } from 'agora-virtual-background-extension';

const extension = new VirtualBackgroundExtension();
await AgoraRTC.registerExtensions([extension]);

const processor = extension.createProcessor();
await localVideoTrack.current.pipe(processor).pipe(localVideoTrack.current.processorDestination);

// Enable with image/blur
await processor.enable();
```

## 8. Server-Side Call Metrics

Add to server.cjs:

```javascript
const callMetrics = {};

app.post('/api/metrics', (req, res) => {
  const { userId, channelName, duration, quality } = req.body;
  
  if (!callMetrics[channelName]) {
    callMetrics[channelName] = [];
  }
  
  callMetrics[channelName].push({
    userId,
    duration,
    quality,
    timestamp: new Date()
  });
  
  res.json({ success: true });
});

app.get('/api/metrics/:channelName', (req, res) => {
  const metrics = callMetrics[req.params.channelName] || [];
  res.json(metrics);
});
```

## 9. Implement Muted Icons in UI

Update RemoteTile:

```typescript
const RemoteTile: React.FC<{ user: IAgoraRTCRemoteUser }> = ({ user }) => {
  return (
    <div className="relative bg-black rounded-xl h-60 overflow-hidden">
      <div className="w-full h-full" />
      {!user.videoTrack && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
          <span className="text-4xl">🎤</span>
        </div>
      )}
      <div className="absolute bottom-1 left-1 right-1 flex justify-between items-center">
        <span className="bg-black/70 px-2 py-1 text-xs rounded">
          User {user.uid}
        </span>
        {!user.audioTrack && <span>🔇</span>}
        {!user.videoTrack && <span>📹</span>}
      </div>
    </div>
  );
};
```

## 10. Implement Audio-Only Mode

```typescript
const toggleAudioOnly = async () => {
  if (!audioOnlyMode) {
    // Publish only audio
    await client.unpublish(localVideoTrack.current);
    await client.publish(localAudioTrack.current);
    setAudioOnlyMode(true);
  } else {
    // Publish audio + video
    await client.unpublish(localAudioTrack.current);
    await client.publish([localAudioTrack.current, localVideoTrack.current]);
    setAudioOnlyMode(false);
  }
};
```

## Performance Optimization

### Reduce CPU Usage:
```typescript
const client = AgoraRTC.createClient({
  mode: 'rtc',
  codec: 'vp8',
  areaOfInterest: {
    // Only transmit center of video
    areaWidth: 0.5,
    areaHeight: 0.5,
    priority: 1
  }
});
```

### Adjust Video Quality:
```typescript
const videoProfile = await AgoraRTC.createCameraVideoTrack({
  encoderConfig: {
    width: { ideal: 640 },
    height: { ideal: 480 },
    frameRate: { ideal: 24 },
    bitrateMin: 600,
    bitrateMax: 1000
  }
});
```

## Testing Checklist

- [ ] Test with 2-10 participants
- [ ] Test network switch (WiFi → Mobile)
- [ ] Test mute/unmute functionality
- [ ] Test screen sharing with multiple users
- [ ] Test connection recovery after disconnect
- [ ] Test on mobile devices (iOS/Android)
- [ ] Test error scenarios (no camera, no microphone)
- [ ] Performance test (CPU/memory usage)
- [ ] Security test (token expiration)
- [ ] Load test (max concurrent calls)
