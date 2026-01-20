// Version check to force cache refresh - update timestamp to bust cache
const APP_VERSION = '2.1.0-' + Date.now();
console.log('=== MAIN.TSX STARTING ===', new Date().toISOString());
console.log('📦 App Version:', APP_VERSION);
console.log('🔄 If you see old code, clear cache and hard refresh (Ctrl+Shift+R)');

import React from 'react';
import { createRoot } from 'react-dom/client';
import { DEV_MODE } from './config/dev.config';
import DevApp from './DevApp.tsx';
import App from './App.tsx';
import './index.css';

console.log('🚀 Main.tsx loaded, DEV_MODE =', DEV_MODE);

const rootElement = document.getElementById("root");
if (!rootElement) {
  console.error('❌ Root element not found!');
  document.body.innerHTML = '<div style="padding: 20px; color: red; font-family: sans-serif;"><h1>Error: Root element not found!</h1></div>';
  throw new Error("Root element not found!");
}

console.log('✅ Root element found');

const root = createRoot(rootElement);
const AppToRender = DEV_MODE ? DevApp : App;

console.log('🚀 Rendering:', DEV_MODE ? 'DevApp' : 'App');

try {
  root.render(React.createElement(AppToRender));
  console.log('✅ App rendered successfully');
} catch (error: any) {
  console.error('❌ Error rendering app:', error);
  console.error('Error stack:', error?.stack);
  root.render(
    React.createElement('div', {
      style: { padding: '20px', fontFamily: 'sans-serif', color: 'red', maxWidth: '600px', margin: '50px auto' }
    },
      React.createElement('h1', null, 'Error Rendering App'),
      React.createElement('p', null, error?.message || 'Unknown error'),
      React.createElement('pre', { style: { background: '#f5f5f5', padding: '10px', overflow: 'auto', fontSize: '12px' } }, error?.stack || ''),
      React.createElement('button', {
        onClick: () => window.location.reload(),
        style: { marginTop: '20px', padding: '10px 20px', cursor: 'pointer' }
      }, 'Reload Page')
    )
  );
}

console.log('=== MAIN.TSX FINISHED ===');

