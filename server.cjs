const path = require('path');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { RtcTokenBuilder, RtcRole } = require('agora-access-token');

// Load environment variables from .env.local (dev) and .env
require('dotenv').config({ path: path.resolve(__dirname, '.env.local') });
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Agora credentials - MUST be set in environment variables for security
const AGORA_APP_ID = process.env.AGORA_APP_ID;
const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

if (!AGORA_APP_ID || !AGORA_APP_CERTIFICATE) {
  console.error('❌ AGORA_APP_ID and AGORA_APP_CERTIFICATE must be set in environment variables');
  process.exit(1);
}

// Middleware
app.use(cors());
app.use(express.json());

// Config endpoint - returns Agora App ID to frontend
app.get('/api/config', (req, res) => {
  res.json({
    agoraAppId: AGORA_APP_ID || null
  });
});

// Forgot Password Endpoint
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ 
        message: 'Email is required' 
      });
    }

    console.log('Forwarding forgot password request for email:', email);

    // Forward the request to the external API
    const response = await axios.post(
      'https://medhamatrix.com/auth/api/auth/forgot-password/',
      { email },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('External API response:', response.status);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Forgot password error:', error.message);
    
    if (error.response) {
      // API returned an error
      console.error('API Error Status:', error.response.status);
      res.status(error.response.status).json(
        error.response.data || { message: 'An error occurred' }
      );
    } else {
      // Network error or other issue
      res.status(500).json({ 
        message: error.message || 'An error occurred while processing your request' 
      });
    }
  }
});

// Reset Password Endpoint (proxy)
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, uid, password } = req.body;

    if (!token || !uid || !password) {
      return res.status(400).json({ message: 'token, uid and password are required' });
    }

    console.log('Forwarding reset password request for uid:', uid);

    // Forward the request to the external API
    const response = await axios.post(
      'https://medhamatrix.com/auth/api/auth/reset-password',
      { token, uid, password },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('External API response (reset):', response.status);
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Reset password error:', error.message);
    if (error.response) {
      console.error('API Error Status:', error.response.status);
      res.status(error.response.status).json(error.response.data || { message: 'An error occurred' });
    } else {
      res.status(500).json({ message: error.message || 'An error occurred while processing your request' });
    }
  }
});

// Agora token generation endpoint (official builder)
app.get('/api/agora-token', (req, res) => {
  const { channelName, uid = 0, role = 'publisher', expireSeconds = 3600 } = req.query;

  if (!channelName) {
    return res.status(400).json({ error: 'Channel name is required' });
  }

  try {
    const channelNameStr = String(channelName);
    const uidNum = Number(uid);
    const expireSecondsNum = Number(expireSeconds);

    if (!channelNameStr || channelNameStr.length === 0 || channelNameStr.length > 64) {
      return res.status(400).json({ error: 'Invalid channelName: must be 1-64 characters' });
    }

    if (isNaN(uidNum) || uidNum < 0 || uidNum > 4294967295) {
      return res.status(400).json({ error: 'Invalid uid: must be a number 0-4294967295' });
    }

    if (isNaN(expireSecondsNum) || expireSecondsNum < 1 || expireSecondsNum > 86400 * 30) {
      return res.status(400).json({ error: 'Invalid expireSeconds: must be a number 1-2592000 seconds' });
    }

    const rtcRole = role === 'publisher' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpireTime = currentTimestamp + expireSecondsNum;

    const token = RtcTokenBuilder.buildTokenWithUid(
      AGORA_APP_ID,
      AGORA_APP_CERTIFICATE,
      channelNameStr,
      uidNum,
      rtcRole,
      privilegeExpireTime
    );

    res.json({
      token,
      appId: AGORA_APP_ID,
      channel: channelNameStr,
      uid: uidNum
    });
  } catch (error) {
    console.error('Token generation error:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
