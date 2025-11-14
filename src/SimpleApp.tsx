import { useState } from 'react';

export default function SimpleApp() {
  const [count, setCount] = useState(0);

  console.log('SimpleApp rendering, count:', count);

  return (
    <div style={{ 
      padding: '40px', 
      fontFamily: 'Arial',
      background: '#f0f0f0',
      minHeight: '100vh'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        background: 'white',
        padding: '40px',
        borderRadius: '20px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ color: '#3B82F6' }}>🎯 Simple React Test</h1>
        <p>If you can see this, React is working!</p>
        
        <div style={{ marginTop: '20px' }}>
          <button 
            onClick={() => setCount(count + 1)}
            style={{
              padding: '12px 24px',
              background: '#3B82F6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Count: {count}
          </button>
        </div>

        <div style={{ marginTop: '30px', padding: '15px', background: '#e8f4f8', borderRadius: '8px' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#0369a1' }}>Next Steps:</h3>
          <ol style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.8' }}>
            <li>Test if LoginScreen component works</li>
            <li>Test if Sonner (toast) works</li>
            <li>Test if full App works</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
