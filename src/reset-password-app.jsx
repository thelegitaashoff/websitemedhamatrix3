import React from 'react';
import ReactDOM from 'react-dom/client';
import ResetPassword from './ResetPassword';

const container = document.getElementById('root');
if (!container) {
  console.error('Root element not found');
} else {
  const root = ReactDOM.createRoot(container);
  root.render(
    <React.StrictMode>
      <ResetPassword />
    </React.StrictMode>
  );
}
