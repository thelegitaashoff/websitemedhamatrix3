const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from dist directory
app.use(express.static(path.join(__dirname, 'dist')));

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

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

