// ==========================================
// TYPE DEFINITIONS - Centralized types
// ==========================================

export interface Prize {
  id?: string;
  name: string;
  color: string;
  probability: number; // 0-1 range (e.g., 0.25 = 25%)
  totalQuantity: number;
  remaining: number;
  image?: string;
  active?: boolean;
}

export interface Employee {
  employeeCode: string;
  name?: string;
  department?: string;
  hasSpun: boolean;
  wonPrize?: string;
  spinTime?: string;
  createdAt?: string;
}

export interface WinHistory {
  id?: string;
  employeeCode: string;
  employeeName?: string;
  prize: string;
  timestamp: string;
}

export interface AppConfig {
  eventActive: boolean;
  eventName: string;
  totalSpins: number;
  createdAt?: string;
  updatedAt?: string;
}

export type Screen = 'login' | 'wheel' | 'admin';

// API Response Types
export interface ValidateResponse {
  valid: boolean;
  hasSpun: boolean;
  employeeName?: string;
  message?: string;
}

export interface SpinResponse {
  success: boolean;
  prize?: Prize;
  message?: string;
  error?: string;
}

export interface ApiError {
  error: string;
  message: string;
  code?: string;
}
