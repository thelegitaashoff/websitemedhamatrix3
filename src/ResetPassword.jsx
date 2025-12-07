import React, { useState } from 'react';
import './ResetPassword.css';

function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);

  const token = getQueryParam('token');
  const uid = getQueryParam('uid');
  const isResetMode = token && uid;

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (!email) {
      setMessageType('error');
      setMessage('Please enter your email address.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('https://medhamatrix.com/auth/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const contentType = response.headers.get('content-type');
      let data;
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = { message: await response.text() };
      }
      if (response.ok) {
        setMessageType('success');
        setMessage('Password reset link sent! Check your email.');
        setEmail('');
      } else {
        setMessageType('error');
        setMessage(data.message || 'Failed to send reset link.');
      }
    } catch (error) {
      setMessageType('error');
      setMessage(error.message || 'An error occurred. Please try again.');
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessageType('error');
      setMessage('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setMessageType('error');
      setMessage('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('https://medhamatrix.com/auth/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, uid, password }),
      });
      const contentType = response.headers.get('content-type');
      let data;
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = { message: await response.text() };
      }
      if (response.ok) {
        setMessageType('success');
        setMessage('Password reset successful! You can now log in.');
        setPassword('');
        setConfirmPassword('');
      } else {
        setMessageType('error');
        setMessage(data.message || 'Failed to reset password.');
      }
    } catch (error) {
      setMessageType('error');
      setMessage(error.message || 'An error occurred. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="reset-password-container">
      <div className="reset-password-card">
        <div className="reset-password-header">
          <div className="logo-section">
            <img src="/app_logo.png" alt="MedhaMatrix Logo" className="logo" />
          </div>
          <h1>{isResetMode ? 'Reset Your Password' : 'Forgot Password'}</h1>
          <p>{isResetMode ? 'Enter your new password below' : 'Enter your email to receive a reset link'}</p>
        </div>

        {isResetMode ? (
          <form onSubmit={handleSubmit} className="reset-password-form">
            <div className="form-group">
              <label htmlFor="password">New Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter new password"
                required
                minLength={6}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required
                minLength={6}
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="submit-button"
            >
              {loading ? (
                <>
                  <span className="spinner"></span> Resetting...
                </>
              ) : (
                'Reset Password'
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequestReset} className="reset-password-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="submit-button"
            >
              {loading ? (
                <>
                  <span className="spinner"></span> Sending...
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>
          </form>
        )}

        {message && (
          <div className={`message message-${messageType}`}>
            {messageType === 'success' ? '✓ ' : '✗ '}{message}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
