import { createHmac } from 'crypto';

/**
 * Generates an Agora RTC token for video calling.
 *
 * This function implements the official Agora token builder logic using HMAC-SHA256.
 * It's designed to be used in server-side environments (Node.js) to generate tokens securely.
 *
 * For React/Flutter-Web projects:
 * - Call this function on your backend/server to generate tokens.
 * - Never expose appCertificate in client-side code.
 * - Pass the generated token to your client app for joining Agora channels.
 *
 * @param appId - Your Agora App ID (32-character string from Agora Console)
 * @param appCertificate - Your Agora App Certificate (32-character string from Agora Console)
 * @param channelName - The channel name for the video call
 * @param uid - User ID (0 for auto-assignment, or specific number)
 * @param role - User role ('publisher' or 'subscriber')
 * @param expireSeconds - Token expiration time in seconds (default 3600 = 1 hour)
 * @returns Base64-encoded RTC token string
 *
 * @throws Error if parameters are invalid or token generation fails
 */
export function generateAgoraToken(
  appId: string,
  appCertificate: string,
  channelName: string,
  uid: number = 0,
  role: 'publisher' | 'subscriber' = 'publisher',
  expireSeconds: number = 3600
): string {
  // Validate inputs
  if (!appId || appId.length !== 32 || !/^[0-9a-fA-F]{32}$/.test(appId)) {
    throw new Error('Invalid appId: must be 32 hex characters');
  }
  if (!appCertificate || appCertificate.length !== 32 || !/^[0-9a-fA-F]{32}$/.test(appCertificate)) {
    throw new Error('Invalid appCertificate: must be 32 hex characters');
  }
  if (!channelName || channelName.length === 0 || channelName.length > 64) {
    throw new Error('Invalid channelName: must be 1-64 characters');
  }
  if (uid < 0 || uid > 4294967295) {
    throw new Error('Invalid uid: must be 0-4294967295');
  }
  if (expireSeconds <= 0 || expireSeconds > 86400 * 30) {
    throw new Error('Invalid expireSeconds: must be 1-2592000 seconds');
  }

  // Constants
  const VERSION: number = 1;
  const PRIVILEGE_JOIN_CHANNEL: number = 1;
  const PRIVILEGE_PUBLISH_AUDIO_VIDEO: number = 2;

  // Calculate timestamps
  const currentTime = Math.floor(Date.now() / 1000);
  const expireTime = currentTime + expireSeconds;
  const salt = crypto.randomBytes(4).readUInt32BE(0);

  // Determine privilege based on role
  const privilege = role === 'publisher' ? (PRIVILEGE_JOIN_CHANNEL | PRIVILEGE_PUBLISH_AUDIO_VIDEO) : PRIVILEGE_JOIN_CHANNEL;

  // Build content for signature
  const content = Buffer.alloc(0);

  // Version (1 byte)
  const versionBuf = Buffer.alloc(4);
  versionBuf.writeUInt32LE(VERSION, 0);
  let contentWithVersion = Buffer.concat([content, versionBuf.subarray(0, 1)]);

  // App ID (32 bytes)
  const appIdBuf = Buffer.from(appId, 'hex');
  contentWithVersion = Buffer.concat([contentWithVersion, appIdBuf]);

  // Expire time (4 bytes)
  const expireTimeBuf = Buffer.alloc(4);
  expireTimeBuf.writeUInt32LE(expireTime, 0);
  contentWithVersion = Buffer.concat([contentWithVersion, expireTimeBuf]);

  // Salt (4 bytes)
  const saltBuf = Buffer.alloc(4);
  saltBuf.writeUInt32LE(salt, 0);
  contentWithVersion = Buffer.concat([contentWithVersion, saltBuf]);

  // Channel name length (2 bytes) + channel name
  const channelNameBuf = Buffer.from(channelName, 'utf8');
  const channelNameLenBuf = Buffer.alloc(2);
  channelNameLenBuf.writeUInt16LE(channelNameBuf.length, 0);
  contentWithVersion = Buffer.concat([contentWithVersion, channelNameLenBuf, channelNameBuf]);

  // UID (4 bytes)
  const uidBuf = Buffer.alloc(4);
  uidBuf.writeUInt32LE(uid, 0);
  contentWithVersion = Buffer.concat([contentWithVersion, uidBuf]);

  // Privilege expired timestamp (4 bytes) - same as expireTime for simplicity
  contentWithVersion = Buffer.concat([contentWithVersion, expireTimeBuf]);

  // Privilege salt (4 bytes) - same as salt for simplicity
  contentWithVersion = Buffer.concat([contentWithVersion, saltBuf]);

  // Privilege (1 byte)
  const privilegeBuf = Buffer.alloc(1);
  privilegeBuf.writeUInt8(privilege, 0);
  contentWithVersion = Buffer.concat([contentWithVersion, privilegeBuf]);

  // Generate signature using HMAC-SHA256
  const hmac = createHmac('sha256', Buffer.from(appCertificate, 'hex'));
  hmac.update(contentWithVersion);
  const signature = hmac.digest();

  // Build final token: version(1) + signature(32) + content
  const tokenBuffer = Buffer.concat([
    versionBuf.subarray(0, 1),
    signature,
    contentWithVersion.subarray(1) // Skip version byte as it's already at the beginning
  ]);

  // Base64 encode
  return tokenBuffer.toString('base64');
}

/**
 * Example usage:
 *
 * // Server-side (Node.js backend)
 * import { generateAgoraToken } from './agoraToken';
 *
 * const token = generateAgoraToken(
 *   'your-app-id-here',           // From Agora Console
 *   'your-app-certificate-here',  // From Agora Console
 *   'my-channel-name',            // Channel name
 *   12345,                        // User ID (optional, default 0)
 *   'publisher',                  // Role (optional, default 'publisher')
 *   3600                          // Expire in 1 hour (optional, default 3600)
 * );
 *
 * // Send token to client via API
 * res.json({ token });
 *
 * // Client-side (React/Flutter-Web)
 * // Use the token received from your backend
 * await client.join(appId, channelName, token, uid);
 *
 * Security notes:
 * - Always generate tokens on the server-side
 * - Never expose appCertificate in client code
 * - Use HTTPS for token transmission
 * - Set appropriate expiration times
 * - For error 4096 (invalid token), verify appId, appCertificate, and token generation logic
 */
