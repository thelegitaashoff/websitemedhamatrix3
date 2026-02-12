# Agora Video Call Integration Guide

Your website now has a complete Agora video call integration. Follow these steps to get it running.

## 1. Get Agora Credentials

1. Sign up at [Agora.io](https://www.agora.io/)
2. Create a new project in Agora Console
3. Get your **App ID** and **App Certificate**

## 2. Environment Variables Setup

### Create `.env.local` in root folder with:

```env
# Backend - Server credentials (secret, keep on server only)
AGORA_APP_ID=your_actual_app_id
AGORA_APP_CERTIFICATE=your_actual_app_certificate

# Frontend - Vite environment variables (exposed in client bundle, safe to publish)
VITE_AGORA_APP_ID=your_actual_app_id
VITE_TOKEN_SERVER=http://localhost:5000
```

### For Production:
- Use `https://yourdomain.com` instead of `localhost:5000`
- Store credentials in your deployment platform (Vercel, Heroku, etc.)
- Never commit credentials to Git
- Configure CORS on the token server to allow your frontend origin:
  ```javascript
  // In server.cjs
  app.use(cors({
    origin: 'https://yourfrontenddomain.com',
    methods: ['GET'],
    allowedHeaders: ['Content-Type']
  }));
  ```

## 3. Install Dependencies

Your project already has the required packages:
- ✅ `agora-rtc-sdk-ng` - Video/Audio SDK
- ✅ `agora-access-token` - Token generation

## 4. Start the Services

### Terminal 1 - Start Backend Server:
```bash
node server.cjs
```
Expected output: `Server is running on http://localhost:5000`

### Terminal 2 - Start Frontend Dev Server:
```bash
npm run dev
```

## 5. Access the Video Call

Open your browser to the VideoCall page:
```
http://localhost:5173/videocall
```

## Features Included

✅ **Video & Audio**
- Real-time video transmission
- Microphone/speaker control
- Mute/unmute functionality

✅ **Screen Sharing**
- Share your entire screen
- Toggle between camera and screen

✅ **Call Management**
- Join/leave calls
- Call timer
- Multi-user support

✅ **Error Handling**
- Connection error messages
- Token generation failures
- User-friendly error display

✅ **Security**
- Token-based authentication (expires automatically)
- Environment variable protection
- No hardcoded credentials

## Troubleshooting

### "Token fetch failed"
- Ensure backend server is running on port 5000
- Check `VITE_TOKEN_SERVER` environment variable
- Verify network connectivity

### "Agora App ID not configured"
- Ensure `VITE_AGORA_APP_ID` is set in `.env.local`
- Frontend needs to rebuild after env changes

### No video/audio
- Check browser microphone/camera permissions
- Ensure devices aren't already in use by another app
- Check browser console for specific errors

### Can't see remote users
- Make sure both users are in the same channel ("Test")
- Verify both have sufficient bandwidth
- Check if they're actually subscribed to video track

## API Endpoints

### Token Generation
```
GET /api/agora-token?channelName=Test
```

Response:
```json
{
  "token": "token_string_here",
  "appId": "your_app_id",
  "channel": "Test"
}
```

## Customization

### Change Channel Name:
Edit `src/pages/VideoCall.tsx` around line 11:
```tsx
const CHANNEL_NAME = "My Custom Channel";
```

### Styling:
- Uses Tailwind CSS
- Modify button classes starting with `px-4 py-2`
- Video tiles are in `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3`

### Advanced Settings:
In server.cjs, modify token generation:
- `expireSeconds`: Token validity (default: 1 hour)
- `role`: 'publisher' or 'subscriber'
- `uid`: User ID (0 = auto-assigned)

## Security Best Practices

1. ✅ Never commit `.env.local` (already in `.gitignore`)
2. ✅ Always use HTTPS in production
3. ✅ Rotate App Certificate regularly
4. ✅ Implement user authentication before joining calls
5. ✅ Log token generation for audit trails

## Next Steps

- [ ] Add call recording
- [ ] Implement chat messaging
- [ ] Add call history/analytics
- [ ] Implement user authentication integration
- [ ] Add bandwidth monitoring

## Resources

- [Agora RTC SDK Documentation](https://docs.agora.io/en/Interactive%20Broadcast/landing-page?platform=Web)
- [API Reference](https://docs.agora.io/en/Interactive%20Broadcast/API%20Reference/web_ng/index.html)
- [Sample Projects](https://github.com/AgoraIO/API-Examples)
