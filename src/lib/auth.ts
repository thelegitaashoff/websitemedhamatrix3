export const getAuthorizationHeaderValue = (): string | null => {
  // 1) Environment variables (preferred)
  const fullHeader = import.meta.env?.VITE_AUTHORIZATION?.trim(); // e.g., "Token abc" or "Bearer abc"
  if (fullHeader) return fullHeader;
  const rawToken = (import.meta.env?.VITE_TOKEN || import.meta.env?.VITE_API_TOKEN)?.trim();
  if (rawToken) return `Token ${rawToken}`; // Build "Authorization: Token <token>"

  // 2) localStorage (for dynamically generated tokens)
  if (typeof window !== 'undefined') {
    try {
      const storedToken = localStorage.getItem('authToken')?.trim();
      if (storedToken) {
        if (storedToken.startsWith('Token ') || storedToken.startsWith('Bearer ')) {
          return storedToken;
        } else {
          return `Token ${storedToken}`;
        }
      }
    } catch (error) {
      // Ignore SecurityError or other DOMExceptions
    }
  }

  // 3) Cookies fallback
  if (typeof document === 'undefined') return null;
  const readCookie = (name: string): string | null => {
    const parts = document.cookie.split(';').map(p => p.trim());
    const prefix = name + '=';
    const part = parts.find(p => p.startsWith(prefix));
    return part ? decodeURIComponent(part.slice(prefix.length)) : null;
  };
  // If a cookie already contains a full header value, use as-is
  const authCookies = ['Authorization', 'authorization'];
  for (const n of authCookies) {
    const v = readCookie(n);
    if (v && (v.startsWith('Token ') || v.startsWith('Bearer '))) return v;
  }
  // Otherwise, accept a raw token cookie and prefix with Token
  const tokenCookies = ['token', 'api_token', 'authToken'];
  for (const n of tokenCookies) {
    const v = readCookie(n);
    if (v && v.trim()) return `Token ${v.trim()}`;
  }
  return null;
};

