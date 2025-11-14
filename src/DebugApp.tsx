import React from 'react';

export default function DebugApp() {
  console.log('DEBUG APP RENDERING');
  
  return (
    <div style={{ 
      padding: '40px', 
      fontFamily: 'Arial',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      color: 'white'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        background: 'white',
        padding: '40px',
        borderRadius: '20px',
        color: '#333',
        boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{ color: '#667eea', marginBottom: '20px' }}>🎉 React is Working!</h1>
        
        <div style={{ 
          padding: '20px', 
          background: '#d4edda', 
          borderRadius: '10px',
          marginBottom: '20px',
          border: '2px solid #c3e6cb'
        }}>
          <strong style={{ color: '#155724' }}>✅ Frontend Status: OK</strong>
          <p style={{ color: '#155724', margin: '10px 0 0 0' }}>
            React app is mounted and rendering successfully!
          </p>
        </div>

        <h2 style={{ color: '#667eea', fontSize: '20px', marginTop: '30px' }}>System Check:</h2>
        <ul style={{ lineHeight: '1.8' }}>
          <li>✅ React: {React.version}</li>
          <li>✅ Node environment: {import.meta.env.MODE}</li>
          <li>✅ Timestamp: {new Date().toLocaleString('vi-VN')}</li>
        </ul>

        <button 
          onClick={() => {
            alert('Button works!');
            console.log('Button clicked!');
          }}
          style={{
            background: '#667eea',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            marginTop: '20px'
          }}
        >
          Test Button Click
        </button>

        <div style={{ marginTop: '30px', padding: '15px', background: '#fff3cd', borderRadius: '8px' }}>
          <p style={{ margin: 0, color: '#856404' }}>
            <strong>Next step:</strong> Switch back to main App to test full features
          </p>
        </div>
      </div>
    </div>
  );
}
