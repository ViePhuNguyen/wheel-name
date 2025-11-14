// ==========================================
// VALIDATORS - Input validation utilities
// ==========================================

import { CONFIG, ERROR_MESSAGES } from './constants';
import type { Prize } from '../types';

/**
 * Validate employee code format
 */
export function validateEmployeeCode(code: string): { valid: boolean; error?: string } {
  const trimmedCode = code.trim();
  
  if (!trimmedCode) {
    return { valid: false, error: ERROR_MESSAGES.EMPTY_EMPLOYEE_CODE };
  }
  
  if (trimmedCode.length < CONFIG.MIN_EMPLOYEE_CODE_LENGTH) {
    return { valid: false, error: ERROR_MESSAGES.EMPLOYEE_CODE_TOO_SHORT };
  }
  
  if (trimmedCode.length > CONFIG.MAX_EMPLOYEE_CODE_LENGTH) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_EMPLOYEE_CODE };
  }
  
  // Optional: Add regex pattern validation
  // const pattern = /^[A-Z0-9]+$/i;
  // if (!pattern.test(trimmedCode)) {
  //   return { valid: false, error: ERROR_MESSAGES.INVALID_EMPLOYEE_CODE };
  // }
  
  return { valid: true };
}

/**
 * Validate prize data
 */
export function validatePrize(prize: Partial<Prize>): { valid: boolean; error?: string } {
  if (!prize.name || !prize.name.trim()) {
    return { valid: false, error: 'Tên giải thưởng không được để trống' };
  }
  
  if (typeof prize.probability !== 'number' || prize.probability < 0 || prize.probability > 1) {
    return { valid: false, error: 'Tỷ lệ phải từ 0% đến 100%' };
  }
  
  if (typeof prize.remaining !== 'number' || prize.remaining < 0) {
    return { valid: false, error: 'Số lượng còn lại không hợp lệ' };
  }
  
  if (!prize.color || !/^#[0-9A-F]{6}$/i.test(prize.color)) {
    return { valid: false, error: 'Màu sắc không hợp lệ' };
  }
  
  return { valid: true };
}

/**
 * Validate total probability of all prizes
 */
export function validateProbabilitySum(prizes: Prize[]): { valid: boolean; error?: string } {
  const total = prizes.reduce((sum, p) => sum + p.probability, 0);
  const tolerance = 0.01; // Allow 1% tolerance
  
  if (Math.abs(total - 1) > tolerance) {
    return { 
      valid: false, 
      error: `Tổng tỷ lệ hiện tại: ${(total * 100).toFixed(1)}%. ${ERROR_MESSAGES.PROBABILITY_SUM_ERROR}` 
    };
  }
  
  return { valid: true };
}

/**
 * Check if admin key is valid
 */
export function isValidAdminKey(key: string): boolean {
  return key.trim() === CONFIG.ADMIN_KEY;
}
