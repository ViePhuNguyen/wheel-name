import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';

export default function TestToast() {
  console.log('TestToast rendering');

  return (
    <div style={{ 
      padding: '40px', 
      fontFamily: 'Arial',
      minHeight: '100vh',
      background: '#f5f5f5'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        background: 'white',
        padding: '40px',
        borderRadius: '20px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ color: '#3B82F6' }}>🍞 Toast Component Test</h1>
        
        <div style={{ marginTop: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => toast.success('Success!')}
            style={{
              padding: '12px 24px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Success Toast
          </button>

          <button 
            onClick={() => toast.error('Error!')}
            style={{
              padding: '12px 24px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Error Toast
          </button>

          <button 
            onClick={() => toast.info('Info!')}
            style={{
              padding: '12px 24px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Info Toast
          </button>
        </div>

        <div style={{ marginTop: '30px', padding: '15px', background: '#fef3c7', borderRadius: '8px' }}>
          <p style={{ margin: 0, color: '#92400e' }}>
            ✅ If toasts appear when you click buttons, Sonner is working correctly!
          </p>
        </div>
      </div>

      <Toaster position="top-right" richColors />
    </div>
  );
}
