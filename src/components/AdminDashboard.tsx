import React, { useState, useRef } from 'react';
import { CustomButton } from './CustomButton';
import { CustomInput } from './CustomInput';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { LogOut, Plus, Pencil, Trash2, Users, Gift, TrendingUp, Package, Upload, X, Download } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { exportWinHistoryToExcel } from '../utils/excelExport';
import { validatePrize, validateProbabilitySum } from '../utils/validators';
import { SUCCESS_MESSAGES } from '../utils/constants';
import { toast } from 'sonner';
import type { Prize, WinHistory } from '../types';

interface AdminDashboardProps {
  prizes: Prize[];
  onUpdatePrizes: (prizes: Prize[]) => void;
  winHistory: WinHistory[];
  totalSpins: number;
  onLogout: () => void;
}

export function AdminDashboard({
  prizes,
  onUpdatePrizes,
  winHistory,
  totalSpins,
  onLogout
}: AdminDashboardProps) {
  const [showPrizeModal, setShowPrizeModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingPrize, setEditingPrize] = useState<Prize | null>(null);
  const [prizeToDelete, setPrizeToDelete] = useState<Prize | null>(null);

  const [prizeName, setPrizeName] = useState('');
  const [prizeRemaining, setPrizeRemaining] = useState('');
  const [prizeRate, setPrizeRate] = useState('');
  const [prizeColor, setPrizeColor] = useState('#3B82F6');
  const [prizeImage, setPrizeImage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalRate = prizes.reduce((sum, p) => sum + p.probability, 0);
  const rateWarning = Math.abs(totalRate - 1) > 0.01;

  const totalWins = winHistory.length;
  const totalRemaining = prizes.reduce((sum, p) => sum + p.remaining, 0);

  const handleOpenAddModal = () => {
    setEditingPrize(null);
    setPrizeName('');
    setPrizeRemaining('');
    setPrizeRate('');
    setPrizeColor('#3B82F6');
    setPrizeImage('');
    setShowPrizeModal(true);
  };

  const handleOpenEditModal = (prize: Prize) => {
    setEditingPrize(prize);
    setPrizeName(prize.name);
    setPrizeRemaining(prize.remaining.toString());
    setPrizeRate((prize.probability * 100).toString());
    setPrizeColor(prize.color);
    setPrizeImage(prize.image || '');
    setShowPrizeModal(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPrizeImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setPrizeImage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSavePrize = () => {
    const remaining = parseInt(prizeRemaining);
    const rate = parseFloat(prizeRate) / 100;

    if (!prizeName || isNaN(remaining) || isNaN(rate)) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    const prizeData: Partial<Prize> = {
      name: prizeName,
      remaining,
      totalQuantity: remaining, // For new prizes, total = remaining
      probability: rate,
      color: prizeColor,
      image: prizeImage || undefined,
      active: true
    };

    // Validate prize data
    const validation = validatePrize(prizeData as Prize);
    if (!validation.valid) {
      toast.error(validation.error || 'Dữ liệu không hợp lệ');
      return;
    }

    let updatedPrizes: Prize[];
    if (editingPrize) {
      updatedPrizes = prizes.map(p =>
        p.name === editingPrize.name ? { ...p, ...prizeData } as Prize : p
      );
      toast.success(SUCCESS_MESSAGES.PRIZE_UPDATED);
    } else {
      updatedPrizes = [...prizes, prizeData as Prize];
      toast.success(SUCCESS_MESSAGES.PRIZE_ADDED);
    }

    // Validate total probability
    const probValidation = validateProbabilitySum(updatedPrizes);
    if (!probValidation.valid) {
      toast.warning(probValidation.error || 'Cảnh báo tỷ lệ');
    }

    onUpdatePrizes(updatedPrizes);
    setShowPrizeModal(false);
  };

  const handleDeletePrize = () => {
    if (prizeToDelete) {
      const updated = prizes.filter(p => p.name !== prizeToDelete.name);
      onUpdatePrizes(updated);
      setShowDeleteModal(false);
      setPrizeToDelete(null);
      toast.success(SUCCESS_MESSAGES.PRIZE_DELETED);
    }
  };

  const openDeleteModal = (prize: Prize) => {
    setPrizeToDelete(prize);
    setShowDeleteModal(true);
  };

  const handleExportExcel = () => {
    try {
      exportWinHistoryToExcel(winHistory);
      toast.success(SUCCESS_MESSAGES.EXPORT_SUCCESS);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Lỗi khi xuất file Excel');
    }
  };

  return (
    <div className="min-h-screen bg-bg-light">
      {/* Header */}
      <div className="bg-white border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-warning rounded-xl flex items-center justify-center">
              <span className="text-xl">👨‍💼</span>
            </div>
            <div>
              <h2 className="text-heading">Admin Dashboard</h2>
              <p className="text-sub">Quản lý vòng quay</p>
            </div>
          </div>
          <CustomButton variant="outline" onClick={onLogout}>
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </CustomButton>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-sub">Tổng lượt quay</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl text-heading">{totalSpins}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-sub">Tổng người trúng</CardTitle>
              <Gift className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl text-heading">{totalWins}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-sub">Tỷ lệ trúng</CardTitle>
              <TrendingUp className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl text-heading">
                {totalSpins > 0 ? ((totalWins / totalSpins) * 100).toFixed(1) : 0}%
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm text-sub">Quà còn lại</CardTitle>
              <Package className="h-4 w-4 text-error" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl text-heading">{totalRemaining}</div>
            </CardContent>
          </Card>
        </div>

        {/* Rate Warning */}
        {rateWarning && (
          <Alert className="mb-6 border-warning bg-warning/10">
            <AlertDescription className="text-warning">
              ⚠️ Tổng tỷ lệ hiện tại là {(totalRate * 100).toFixed(1)}%. Cần điều chỉnh về 100%.
            </AlertDescription>
          </Alert>
        )}

        {/* Prizes Table */}
        <Card className="mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Danh sách quà</CardTitle>
            <CustomButton onClick={handleOpenAddModal} size="md">
              <Plus className="w-4 h-4" />
              Thêm quà
            </CustomButton>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ảnh</TableHead>
                  <TableHead>Tên quà</TableHead>
                  <TableHead>Màu</TableHead>
                  <TableHead>Còn lại</TableHead>
                  <TableHead>Tỷ lệ</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prizes.map((prize, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden"
                        style={{ backgroundColor: prize.color + '20' }}
                      >
                        {prize.image ? (
                          <ImageWithFallback
                            src={prize.image}
                            alt={prize.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xl">🎁</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{prize.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded border border-border"
                          style={{ backgroundColor: prize.color }}
                        />
                        {prize.color}
                      </div>
                    </TableCell>
                    <TableCell>{prize.remaining}</TableCell>
                    <TableCell>{(prize.probability * 100).toFixed(1)}%</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditModal(prize)}
                          className="p-2 hover:bg-accent rounded-lg transition-colors"
                        >
                          <Pencil className="w-4 h-4 text-primary" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(prize)}
                          className="p-2 hover:bg-accent rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-error" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Win History */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Lịch sử trúng thưởng</CardTitle>
            <CustomButton 
              onClick={handleExportExcel} 
              size="md"
              variant="outline"
              disabled={winHistory.length === 0}
            >
              <Download className="w-4 h-4" />
              Xuất Excel
            </CustomButton>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã nhân viên</TableHead>
                  <TableHead>Quà</TableHead>
                  <TableHead>Thời gian</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {winHistory.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-sub">
                      Chưa có lịch sử
                    </TableCell>
                  </TableRow>
                ) : (
                  winHistory.map((win, index) => (
                    <TableRow key={index}>
                      <TableCell>{win.employeeCode}</TableCell>
                      <TableCell>{win.prize}</TableCell>
                      <TableCell>{win.timestamp}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit Prize Modal */}
      <Dialog open={showPrizeModal} onOpenChange={setShowPrizeModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPrize ? 'Chỉnh sửa quà' : 'Thêm quà mới'}</DialogTitle>
            <DialogDescription>
              {editingPrize ? 'Cập nhật thông tin phần quà' : 'Nhập thông tin phần quà mới'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <CustomInput
              label="Tên quà"
              placeholder="Voucher 100k"
              value={prizeName}
              onChange={setPrizeName}
            />
            <CustomInput
              label="Số lượng còn lại"
              type="text"
              placeholder="10"
              value={prizeRemaining}
              onChange={setPrizeRemaining}
            />
            <CustomInput
              label="Tỷ lệ (%)"
              type="text"
              placeholder="25"
              value={prizeRate}
              onChange={setPrizeRate}
            />
            <div>
              <label className="block mb-2 text-heading">Màu sắc</label>
              <input
                type="color"
                value={prizeColor}
                onChange={(e) => setPrizeColor(e.target.value)}
                className="w-full h-12 rounded-xl border-2 border-border cursor-pointer"
              />
            </div>
            
            <div>
              <label className="block mb-2 text-heading">Ảnh giải thưởng</label>
              {prizeImage ? (
                <div className="relative">
                  <div className="w-full h-48 rounded-xl border-2 border-border overflow-hidden bg-gray-50">
                    <ImageWithFallback
                      src={prizeImage}
                      alt="Prize preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <button
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-2 bg-error text-white rounded-lg hover:bg-error/90 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="prize-image-upload"
                  />
                  <label
                    htmlFor="prize-image-upload"
                    className="flex flex-col items-center justify-center w-full h-48 rounded-xl border-2 border-dashed border-border bg-bg-light hover:bg-accent cursor-pointer transition-colors"
                  >
                    <Upload className="w-8 h-8 text-sub mb-2" />
                    <p className="text-sub">Click để upload ảnh</p>
                    <p className="text-xs text-sub mt-1">PNG, JPG (max 5MB)</p>
                  </label>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <CustomButton
                variant="outline"
                onClick={() => setShowPrizeModal(false)}
                className="flex-1"
              >
                Huỷ
              </CustomButton>
              <CustomButton onClick={handleSavePrize} className="flex-1">
                Lưu
              </CustomButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xoá</DialogTitle>
            <DialogDescription>Hành động này không thể hoàn tác</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sub mb-4">
              Bạn có chắc muốn xoá quà <span className="text-heading">{prizeToDelete?.name}</span>?
            </p>
            <div className="flex gap-3">
              <CustomButton
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1"
              >
                Huỷ
              </CustomButton>
              <CustomButton onClick={handleDeletePrize} className="flex-1 bg-error hover:bg-error/90">
                Xoá
              </CustomButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
