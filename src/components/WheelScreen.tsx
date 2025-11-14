import { useState } from 'react';
import { PrizeWheel } from './PrizeWheel';
import { CustomButton } from './CustomButton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { LogOut, Gift } from 'lucide-react';
import { executeSpin } from '../services/api';
import { toast } from 'sonner';
import type { Prize } from '../types';

interface WheelScreenProps {
  employeeCode: string;
  prizes: Prize[];
  onAdminClick: () => void;
  onLogout: () => void;
  onPrizeWon: (prize: string) => void;
  hasSpun: boolean;
  wonPrize?: string;
}

export function WheelScreen({ employeeCode, prizes, onAdminClick, onLogout, onPrizeWon, hasSpun, wonPrize }: WheelScreenProps) {
  const [showResult, setShowResult] = useState(false);
  const [currentPrize, setCurrentPrize] = useState('');
  const [showNoStock, setShowNoStock] = useState(false);
  const [spinning, setSpinning] = useState(false);

  const handleSpinComplete = async (prize: string) => {
    const prizeObj = prizes.find(p => p.name === prize);
    if (prizeObj && prizeObj.remaining <= 0) {
      setShowNoStock(true);
      setSpinning(false);
      return;
    }
    
    // Call backend to record the spin
    try {
      const result = await executeSpin(employeeCode, prizes);
      
      if (!result.success) {
        toast.error(result.message || result.error || 'Có lỗi xảy ra');
        setSpinning(false);
        return;
      }
      
      // Use the prize from backend (for real mode) or the one selected by wheel (mock mode)
      const finalPrize = result.prize?.name || prize;
      setCurrentPrize(finalPrize);
      setShowResult(true);
      onPrizeWon(finalPrize);
    } catch (error) {
      console.error('Spin error:', error);
      toast.error('Không thể hoàn tất quay thưởng');
    } finally {
      setSpinning(false);
    }
  };

  const handleCloseResult = () => {
    setShowResult(false);
  };

  const availablePrizes = prizes.filter(p => p.remaining > 0);
  const totalRemaining = prizes.reduce((sum, p) => sum + p.remaining, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-white to-warning/5">
      {/* Header */}
      <div className="bg-white border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm p-1">
              <img 
                src="/techvify-logo.png" 
                alt="Techvify Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h2 className="text-heading">Lucky Spin</h2>
              <p className="text-sub">Mã NV: {employeeCode}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CustomButton variant="outline" onClick={onLogout}>
              <LogOut className="w-4 h-4" />
            </CustomButton>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Chỉ hiển thị title khi chưa quay hoặc hết quà */}
          {!hasSpun && (
            <div className="text-center mb-8">
              <h1 className="text-heading mb-2">Vòng quay may mắn</h1>
              <p className="text-sub">Nhấn SPIN để quay thưởng!</p>
            </div>
          )}

          {totalRemaining === 0 ? (
            <div className="text-center py-20">
              <div className="max-w-2xl mx-auto">
                <div className="text-8xl mb-6">😔</div>
                <h2 className="text-5xl font-bold text-heading mb-4">ĐÃ HẾT QUÀ</h2>
                <p className="text-xl text-sub">Vui lòng quay lại sau</p>
              </div>
            </div>
          ) : hasSpun ? (
            <div className="text-center py-20">
              <div className="max-w-3xl mx-auto space-y-8">
                {/* Icon và Title */}
                <div className="text-8xl mb-6">🎉</div>
                <h2 className="text-6xl font-bold text-heading mb-6">
                  BẠN ĐÃ THAM GIA!
                </h2>
                
                {/* Thông báo giới hạn */}
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-2xl p-8">
                  <p className="text-2xl font-semibold text-yellow-900 mb-2">
                    ⚠️ MỖI NGƯỜI CHỈ ĐƯỢC QUAY 01 LẦN
                  </p>
                  <p className="text-lg text-yellow-800">
                    Bạn đã sử dụng hết lượt quay của mình
                  </p>
                </div>

                {/* Hiển thị giải đã trúng */}
                {wonPrize && (
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-400 rounded-2xl p-8 mt-6">
                    <p className="text-xl text-green-800 mb-3">
                      🎁 BẠN ĐÃ TRÚNG THƯỞNG
                    </p>
                    <div className="bg-white rounded-xl p-6 shadow-lg">
                      <p className="text-4xl font-bold text-green-600">
                        {wonPrize}
                      </p>
                    </div>
                    <p className="text-sm text-green-700 mt-4">
                      Vui lòng liên hệ ban tổ chức để nhận quà
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
              {/* Wheel */}
              <div className="flex-shrink-0">
                <PrizeWheel
                  prizes={availablePrizes}
                  onSpinComplete={handleSpinComplete}
                  disabled={hasSpun || totalRemaining === 0}
                />
              </div>

              {/* Prize List */}
              <div className="w-full lg:w-80 bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Gift className="w-5 h-5 text-primary" />
                  <h3 className="text-heading">Giải thưởng</h3>
                </div>
                <div className="space-y-3">
                  {prizes.map((prize, index) => (
                    <div
                      key={index}
                      className={`
                        flex items-center gap-3 p-3 rounded-xl border-2 transition-all
                        ${prize.remaining > 0 
                          ? 'border-border bg-white' 
                          : 'border-border/50 bg-gray-100 opacity-50'
                        }
                      `}
                    >
                      <div
                        className="w-16 h-16 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0"
                        style={{ backgroundColor: prize.color + '20' }}
                      >
                        {prize.image ? (
                          <ImageWithFallback
                            src={prize.image}
                            alt={prize.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-2xl">🎁</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium truncate ${prize.remaining > 0 ? 'text-heading' : 'text-gray-400'}`}>
                          {prize.name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Chỉ hiển thị text note khi chưa quay */}
          {!hasSpun && totalRemaining > 0 && (
            <div className="mt-8 text-center">
              <p className="text-sub">Mỗi nhân viên chỉ có 1 lượt quay</p>
            </div>
          )}
        </div>
      </div>

      {/* Result Modal */}
      <Dialog open={showResult} onOpenChange={setShowResult}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">🎉 Chúc mừng!</DialogTitle>
            <DialogDescription className="text-center">Bạn đã trúng thưởng trong vòng quay may mắn</DialogDescription>
          </DialogHeader>
          <div className="py-6 text-center">
            <p className="text-lg mb-2">
              <span className="text-heading">Mã NV: {employeeCode}</span>
            </p>
            <p className="mb-4 text-sub">đã trúng thưởng</p>
            <div className="bg-gradient-to-r from-primary/10 to-warning/10 rounded-xl p-6 mb-6">
              <p className="text-2xl text-heading">{currentPrize}</p>
            </div>
            <CustomButton onClick={handleCloseResult} className="w-full">
              Đóng
            </CustomButton>
          </div>
        </DialogContent>
      </Dialog>

      {/* No Stock Modal */}
      <Dialog open={showNoStock} onOpenChange={setShowNoStock}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hết quà</DialogTitle>
            <DialogDescription>Phần quà này tạm thời không còn</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-center text-sub">Phần quà này đã hết. Vui lòng quay lại sau!</p>
            <CustomButton onClick={() => setShowNoStock(false)} className="w-full mt-4">
              Đóng
            </CustomButton>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
