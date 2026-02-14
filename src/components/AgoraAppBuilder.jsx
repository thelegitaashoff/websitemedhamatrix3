import React, { useEffect, useState } from 'react';

const AgoraAppBuilderComponent = () => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initializeAppBuilder = async () => {
      try {
        // Get Agora configuration from your backend
        const configResponse = await fetch('/api/config');
        if (!configResponse.ok) {
          throw new Error(`Config fetch failed: ${configResponse.status} ${configResponse.statusText}`);
        }
        const configData = await configResponse.json();

        if (!configData.agoraAppId) {
          throw new Error('Agora App ID not configured. Please set AGORA_APP_ID in your .env.local file.');
        }

        // Get token for the channel
        const tokenResponse = await fetch('/api/agora-token?channelName=Test');
        if (!tokenResponse.ok) {
          throw new Error(`Token fetch failed: ${tokenResponse.status} ${tokenResponse.statusText}`);
        }
        const tokenData = await tokenResponse.json();

        if (tokenData.error) {
          throw new Error(`Token generation failed: ${tokenData.error}`);
        }

        // Set up configuration for App Builder
        const appBuilderConfig = {
          appId: configData.agoraAppId,
          channel: 'Test',
          token: tokenData.token,
          uid: tokenData.uid || 0,
          role: 'host',
        };

        setConfig(appBuilderConfig);
        setLoading(false);
      } catch (err) {
        console.error('Agora App Builder initialization error:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    initializeAppBuilder();
  }, []);

  if (loading) {
    return (
      <div style={{
        width: '100%',
        height: '550px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid #ccc',
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '18px', marginBottom: '10px' }}>Loading Agora App Builder...</div>
          <div style={{ fontSize: '14px', color: '#666' }}>Setting up video call interface</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        width: '100%',
        height: '550px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid #ccc',
        backgroundColor: '#ffebee',
        color: '#c62828'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '400px' }}>
          <div style={{ fontSize: '18px', marginBottom: '10px' }}>Connection Error</div>
          <div style={{ fontSize: '14px', marginBottom: '15px' }}>Unable to connect to the video service. Please check your internet connection and try again.</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      width: '100%',
      height: '550px',
      border: '1px solid #ccc',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#fafafa'
    }}>
      <div style={{ textAlign: 'center', maxWidth: '420px', padding: '20px' }}>
        <div style={{ fontSize: '18px', marginBottom: '10px', color: '#111' }}>
          Agora App Builder SDK not bundled
        </div>
        <div style={{ fontSize: '14px', color: '#666' }}>
          This project currently uses the custom <code>/video-call</code> page powered by
          <code> agora-rtc-sdk-ng</code>. If you need App Builder UI, install a valid SDK package
          and wire it here.
        </div>
      </div>
    </div>
  );
};

export default AgoraAppBuilderComponent;
