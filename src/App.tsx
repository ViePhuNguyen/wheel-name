import { useState } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { WheelScreen } from './components/WheelScreen';
import { AdminDashboard } from './components/AdminDashboard';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import { DEFAULT_PRIZES, SUCCESS_MESSAGES } from './utils/constants';
import type { Prize, WinHistory, Screen } from './types';

export default function App() {
  console.log('🚀 App component is rendering!');
  
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [currentEmployeeCode, setCurrentEmployeeCode] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [spunCodes, setSpunCodes] = useState<Set<string>>(new Set());

  // Prizes state - initialized with defaults
  const [prizes, setPrizes] = useState<Prize[]>(DEFAULT_PRIZES);

  const [winHistory, setWinHistory] = useState<WinHistory[]>([]);
  const [totalSpins, setTotalSpins] = useState(0);
  
  console.log('📊 App state:', { currentScreen, prizes: prizes.length, winHistory: winHistory.length });

  const handleLogin = (employeeCode: string) => {
    setCurrentEmployeeCode(employeeCode);
    setIsAdmin(false);
    setCurrentScreen('wheel');
    toast.success(`${SUCCESS_MESSAGES.LOGIN_SUCCESS} Mã NV: ${employeeCode}`);
  };

  const handleAdminLogin = () => {
    setIsAdmin(true);
    setCurrentScreen('admin');
    toast.success(SUCCESS_MESSAGES.ADMIN_LOGIN_SUCCESS);
  };

  const handlePrizeWon = async (prizeName: string) => {
    // This is now called from WheelScreen after animation completes
    // The actual prize selection happens in executeSpin via API
    
    // Update prize remaining (local state only - backend handles this in real mode)
    const updatedPrizes = prizes.map(p =>
      p.name === prizeName ? { ...p, remaining: Math.max(0, p.remaining - 1) } : p
    );
    setPrizes(updatedPrizes);

    // Add to win history
    const now = new Date();
    const timeString = now.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    setWinHistory([
      { employeeCode: currentEmployeeCode, prize: prizeName, timestamp: timeString },
      ...winHistory
    ]);

    // Mark employee code as spun
    setSpunCodes(new Set([...spunCodes, currentEmployeeCode]));
    setTotalSpins(totalSpins + 1);
  };

  const handleLogout = () => {
    setCurrentEmployeeCode('');
    setIsAdmin(false);
    setCurrentScreen('login');
    toast.info(SUCCESS_MESSAGES.LOGOUT_SUCCESS);
  };

  const handleAdminClick = () => {
    if (isAdmin) {
      setCurrentScreen('admin');
    } else {
      toast.error('Bạn cần quyền Admin để truy cập');
    }
  };

  return (
    <div className="min-h-screen">
      {currentScreen === 'login' && (
        <LoginScreen
          onLogin={handleLogin}
          onAdminLogin={handleAdminLogin}
        />
      )}

      {currentScreen === 'wheel' && (
        <WheelScreen
          employeeCode={currentEmployeeCode}
          prizes={prizes}
          onAdminClick={handleAdminClick}
          onLogout={handleLogout}
          onPrizeWon={handlePrizeWon}
          hasSpun={spunCodes.has(currentEmployeeCode)}
          wonPrize={winHistory.find(w => w.employeeCode === currentEmployeeCode)?.prize}
        />
      )}

      {currentScreen === 'admin' && (
        <AdminDashboard
          prizes={prizes}
          onUpdatePrizes={setPrizes}
          winHistory={winHistory}
          totalSpins={totalSpins}
          onLogout={handleLogout}
        />
      )}

      <Toaster position="top-right" richColors />
    </div>
  );
}
