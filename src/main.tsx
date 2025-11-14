import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Log everything for debugging
console.log('=== MAIN.TSX LOADING ===');
console.log('🎬 main.tsx is running!');
console.log('📦 React version:', React.version);
console.log('🌍 Window object:', typeof window);
console.log('📄 Document:', typeof document);

// Create a super simple test component first
function SimpleTest() {
  console.log('� SimpleTest component rendering');
  return React.createElement('div', {
    style: {
      padding: '40px',
      textAlign: 'center',
      fontFamily: 'Arial, sans-serif'
    }
  }, [
    React.createElement('h1', { 
      key: 'h1',
      style: { color: '#4caf50' } 
    }, '✅ React is Working!'),
    React.createElement('p', { 
      key: 'p1' 
    }, 'If you can see this, React is rendering correctly.'),
    React.createElement('p', { 
      key: 'p2',
      style: { fontSize: '14px', color: '#666' }
    }, `React version: ${React.version}`),
    React.createElement('div', {
      key: 'div1',
      style: {
        marginTop: '20px',
        padding: '20px',
        background: '#f0f0f0',
        borderRadius: '8px'
      }
    }, 'This is a minimal React component without any dependencies.')
  ]);
}

const rootElement = document.getElementById('root');
console.log('🎯 Root element:', rootElement);
console.log('🎯 Root element HTML:', rootElement?.outerHTML);

if (!rootElement) {
  const error = 'Root element not found! The #root div is missing from index.html';
  console.error('❌', error);
  throw new Error(error);
}

// Add a loading indicator first
rootElement.innerHTML = '<div style="padding: 40px; text-align: center;">Loading React...</div>';

try {
  console.log('🚀 Creating React root...');
  const root = createRoot(rootElement);
  
  console.log('🎨 Rendering SimpleTest component...');
  root.render(
    React.createElement(React.StrictMode, null,
      React.createElement(SimpleTest)
    )
  );
  
  console.log('✅ React app mounted successfully!');
  
  // Log to confirm render
  setTimeout(() => {
    console.log('⏱️ Post-render check - Root innerHTML length:', rootElement.innerHTML.length);
    console.log('📝 Root content preview:', rootElement.innerHTML.substring(0, 200));
  }, 100);
  
} catch (error) {
  console.error('❌ Error mounting React app:', error);
  console.error('📚 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
  
  rootElement.innerHTML = `
    <div style="padding: 40px; font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
      <h1 style="color: #f44336;">❌ Error Loading React App</h1>
      <div style="background: #fef1f0; border: 2px solid #f44336; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <h2 style="margin-top: 0;">Error Details:</h2>
        <pre style="background: #fff; padding: 15px; border-radius: 4px; overflow-x: auto; white-space: pre-wrap; word-wrap: break-word;">${
          error instanceof Error ? error.message : String(error)
        }</pre>
        ${error instanceof Error && error.stack ? `
          <h3>Stack Trace:</h3>
          <pre style="background: #fff; padding: 15px; border-radius: 4px; overflow-x: auto; font-size: 12px; white-space: pre-wrap; word-wrap: break-word;">${error.stack}</pre>
        ` : ''}
      </div>
      <div style="background: #e3f2fd; border: 2px solid #2196f3; border-radius: 8px; padding: 20px;">
        <h2 style="margin-top: 0; color: #1976d2;">🔧 Troubleshooting Steps:</h2>
        <ol style="text-align: left; line-height: 1.6;">
          <li>Check the browser console for more detailed error messages</li>
          <li>Verify all dependencies are installed: <code>npm install</code></li>
          <li>Clear browser cache and reload</li>
          <li>Try accessing: <a href="/react-test.html">/react-test.html</a> for basic React test</li>
          <li>Try accessing: <a href="/system-check.html">/system-check.html</a> for system diagnostics</li>
        </ol>
      </div>
    </div>
  `;
}

console.log('=== MAIN.TSX LOADED ===');
  