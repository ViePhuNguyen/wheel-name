import { useState } from 'react';
import { CustomInput } from './CustomInput';
import { CustomButton } from './CustomButton';
import { validateEmployeeCode, isValidAdminKey } from '../utils/validators';
import { validateEmployee } from '../services/api';
import { CONFIG } from '../utils/constants';

interface LoginScreenProps {
  onLogin: (employeeCode: string) => void;
  onAdminLogin: () => void;
}

export function LoginScreen({ onLogin, onAdminLogin }: LoginScreenProps) {
  const [employeeCode, setEmployeeCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError('');
    const codeInput = employeeCode.trim();
    
    // Check if input is admin key
    if (isValidAdminKey(codeInput)) {
      onAdminLogin();
      return;
    }

    // Validate employee code format
    const validation = validateEmployeeCode(codeInput);
    if (!validation.valid) {
      setError(validation.error || 'Mã nhân viên không hợp lệ');
      return;
    }

    // Validate with backend/mock API
    setLoading(true);
    try {
      const response = await validateEmployee(codeInput);

      if (!response.valid) {
        setError(response.message || 'Mã nhân viên không hợp lệ');
        return;
      }

      if (response.hasSpun) {
        setError('Bạn đã quay thưởng rồi');
        return;
      }

      // Login successful
      onLogin(codeInput);
    } catch (err) {
      console.error('Error validating employee code:', err);
      setError('Không thể kết nối đến server. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-white to-warning/10 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 bg-white rounded-2xl flex items-center justify-center shadow-lg p-2">
              <img 
                src="/techvify-logo.png" 
                alt="Techvify Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="text-heading mb-2">Lucky Spin</h1>
            <p className="text-sub">Nhập mã nhân viên để tham gia</p>
          </div>

          {/* Input */}
          <div className="space-y-6">
            <CustomInput
              type="text"
              placeholder="Nhập mã nhân viên (VD: 649)"
              value={employeeCode}
              onChange={setEmployeeCode}
              icon="badge"
              label="Mã nhân viên"
              error={error}
              disabled={loading}
            />

            <CustomButton
              size="lg"
              onClick={handleLogin}
              className="w-full"
              disabled={loading}
            >
              {loading ? 'Đang kiểm tra...' : 'Tham gia ngay'}
            </CustomButton>
          </div>
        </div>

        {/* Test Info */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <p className="text-sm text-yellow-900 text-center">
            <span className="font-medium">🎫 Test Mã NV:</span> 649, 100-110
          </p>
          <p className="text-sm text-yellow-900 text-center mt-2">
            <span className="font-medium">🔑 Admin Key:</span> {CONFIG.ADMIN_KEY}
          </p>
          <p className="text-xs text-yellow-700 text-center mt-2">
            Mode: {CONFIG.USE_BACKEND ? '🌐 Backend' : '💾 Mock'}
          </p>
        </div>
      </div>
    </div>
  );
}
