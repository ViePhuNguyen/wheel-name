// ==========================================
// CONSTANTS - Configuration values
// ==========================================

import type { Prize } from '../types';

export const CONFIG = {
  // Admin
  ADMIN_KEY: 'ADMIN-KEY-2025',
  
  // API
  USE_BACKEND: true, // ✅ BACKEND IS READY!
  API_BASE_URL: process.env.VITE_API_URL || 'http://127.0.0.1:5001/lucky-spin-demo/us-central1',
  
  // Validation
  MIN_EMPLOYEE_CODE_LENGTH: 3,
  MAX_EMPLOYEE_CODE_LENGTH: 20,
  
  // UI
  SPIN_DURATION: 5000, // 5 seconds
  TOAST_DURATION: 3000, // 3 seconds
  API_TIMEOUT: 10000, // 10 seconds
  
  // Excel Export
  EXCEL_FILE_PREFIX: 'Lich_su_trung_thuong_',
  
  // Mock Data
  MOCK_API_DELAY: 500, // milliseconds
} as const;

export const ERROR_MESSAGES = {
  EMPTY_EMPLOYEE_CODE: 'Vui lòng nhập mã nhân viên',
  INVALID_EMPLOYEE_CODE: 'Mã nhân viên không hợp lệ',
  EMPLOYEE_CODE_TOO_SHORT: `Mã nhân viên không hợp lệ (tối thiểu ${CONFIG.MIN_EMPLOYEE_CODE_LENGTH} ký tự)`,
  ALREADY_SPUN: 'Bạn đã quay thưởng rồi',
  NETWORK_ERROR: 'Không thể kết nối đến server. Vui lòng thử lại.',
  SERVER_ERROR: 'Lỗi server. Vui lòng thử lại sau.',
  EVENT_INACTIVE: 'Sự kiện chưa được kích hoạt',
  NO_PRIZES_AVAILABLE: 'Không còn giải thưởng',
  INVALID_PRIZE_DATA: 'Dữ liệu giải thưởng không hợp lệ',
  PROBABILITY_SUM_ERROR: 'Tổng tỷ lệ giải thưởng phải bằng 100%',
} as const;

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Đăng nhập thành công!',
  ADMIN_LOGIN_SUCCESS: 'Đăng nhập Admin thành công!',
  LOGOUT_SUCCESS: 'Đã đăng xuất',
  PRIZE_ADDED: 'Đã thêm giải thưởng',
  PRIZE_UPDATED: 'Đã cập nhật giải thưởng',
  PRIZE_DELETED: 'Đã xóa giải thưởng',
  EXPORT_SUCCESS: 'Đã xuất file Excel thành công',
} as const;

// Default prizes for initialization
export const DEFAULT_PRIZES: Prize[] = [
  { 
    name: 'Voucher 100k', 
    color: '#3B82F6', 
    probability: 0.25, 
    totalQuantity: 10,
    remaining: 10,
    active: true
  },
  { 
    name: 'Áo thun', 
    color: '#10B981', 
    probability: 0.10, 
    totalQuantity: 5,
    remaining: 5,
    active: true
  },
  { 
    name: 'Sticker', 
    color: '#F59E0B', 
    probability: 0.60, 
    totalQuantity: 100,
    remaining: 100,
    active: true
  },
  { 
    name: 'Mũ', 
    color: '#EF4444', 
    probability: 0.05, 
    totalQuantity: 3,
    remaining: 3,
    active: true
  }
];
