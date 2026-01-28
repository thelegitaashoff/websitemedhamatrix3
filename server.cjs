const express = require('express');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 5000;

// Agora credentials - MUST be set in environment variables for security
const AGORA_APP_ID = process.env.AGORA_APP_ID;
const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

if (!AGORA_APP_ID || !AGORA_APP_CERTIFICATE) {
  console.warn('⚠️ Warning: AGORA_APP_ID or AGORA_APP_CERTIFICATE not set in environment variables');
  console.warn('Token generation will fail. Please set these environment variables.');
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

// Agora token generation endpoint
app.get('/api/agora-token', (req, res) => {
  const { channelName, uid = 0, role = 'publisher', expireSeconds = 3600 } = req.query;

  if (!channelName) {
    return res.status(400).json({ error: 'Channel name is required' });
  }

  try {
    // Validate inputs
    if (channelName.length === 0 || channelName.length > 64) {
      return res.status(400).json({ error: 'Invalid channelName: must be 1-64 characters' });
    }
    if (uid < 0 || uid > 4294967295) {
      return res.status(400).json({ error: 'Invalid uid: must be 0-4294967295' });
    }
    if (expireSeconds <= 0 || expireSeconds > 86400 * 30) {
      return res.status(400).json({ error: 'Invalid expireSeconds: must be 1-2592000 seconds' });
    }

    // Constants
    const VERSION = 1;
    const PRIVILEGE_JOIN_CHANNEL = 1;
    const PRIVILEGE_PUBLISH_AUDIO_VIDEO = 2;

    // Calculate timestamps
    const currentTime = Math.floor(Date.now() / 1000);
    const expireTime = currentTime + parseInt(expireSeconds);
    const salt = Math.floor(Math.random() * 4294967295); // 32-bit random number

    // Determine privilege based on role
    const privilege = role === 'publisher' ? PRIVILEGE_PUBLISH_AUDIO_VIDEO : PRIVILEGE_JOIN_CHANNEL;

    // Build content for signature
    let content = Buffer.alloc(0);

    // Version (1 byte)
    const versionBuf = Buffer.alloc(4);
    versionBuf.writeUInt32LE(VERSION, 0);
    content = Buffer.concat([content, versionBuf.subarray(0, 1)]);

    // App ID (32 bytes)
    const appIdBuf = Buffer.from(AGORA_APP_ID, 'hex');
    content = Buffer.concat([content, appIdBuf]);

    // Expire time (4 bytes)
    const expireTimeBuf = Buffer.alloc(4);
    expireTimeBuf.writeUInt32LE(expireTime, 0);
    content = Buffer.concat([content, expireTimeBuf]);

    // Salt (4 bytes)
    const saltBuf = Buffer.alloc(4);
    saltBuf.writeUInt32LE(salt, 0);
    content = Buffer.concat([content, saltBuf]);

    // Channel name length (2 bytes) + channel name
    const channelNameBuf = Buffer.from(channelName, 'utf8');
    const channelNameLenBuf = Buffer.alloc(2);
    channelNameLenBuf.writeUInt16LE(channelNameBuf.length, 0);
    content = Buffer.concat([content, channelNameLenBuf, channelNameBuf]);

    // UID (4 bytes)
    const uidBuf = Buffer.alloc(4);
    uidBuf.writeUInt32LE(parseInt(uid), 0);
    content = Buffer.concat([content, uidBuf]);

    // Privilege expired timestamp (4 bytes) - same as expireTime for simplicity
    content = Buffer.concat([content, expireTimeBuf]);

    // Privilege salt (4 bytes) - same as salt for simplicity
    content = Buffer.concat([content, saltBuf]);

    // Privilege (1 byte)
    const privilegeBuf = Buffer.alloc(1);
    privilegeBuf.writeUInt8(privilege, 0);
    content = Buffer.concat([content, privilegeBuf]);

    // Generate signature using HMAC-SHA256
    const hmac = crypto.createHmac('sha256', Buffer.from(AGORA_APP_CERTIFICATE, 'hex'));
    hmac.update(content);
    const signature = hmac.digest();

    // Build final token: version(1) + signature(32) + content
    const tokenBuffer = Buffer.concat([
      versionBuf.subarray(0, 1),
      signature,
      content.subarray(1) // Skip version byte as it's already at the beginning
    ]);

    // Base64 encode
    const token = tokenBuffer.toString('base64');

    res.json({
      token,
      appId: AGORA_APP_ID,
      channel: channelName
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

