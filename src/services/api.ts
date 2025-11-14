// ==========================================
// API SERVICE - Backend communication layer
// ==========================================

import { CONFIG, ERROR_MESSAGES } from '../utils/constants';
import { selectPrize } from '../utils/prizeAlgorithm';
import type { 
  Prize, 
  ValidateResponse, 
  SpinResponse, 
  Employee,
  WinHistory 
} from '../types';

/**
 * Simulate API delay for mock mode
 */
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Mock storage for testing (simulates database)
 */
class MockStorage {
  private employees: Map<string, Employee> = new Map();
  private spinHistory: WinHistory[] = [];
  
  // Pre-populate with test employees
  constructor() {
    this.employees.set('649', {
      employeeCode: '649',
      name: 'Nguyễn Văn A',
      department: 'IT',
      hasSpun: false,
    });
    
    // Add more test employees
    for (let i = 100; i <= 110; i++) {
      this.employees.set(i.toString(), {
        employeeCode: i.toString(),
        name: `Employee ${i}`,
        hasSpun: false,
      });
    }
  }
  
  getEmployee(code: string): Employee | undefined {
    return this.employees.get(code);
  }
  
  hasSpun(code: string): boolean {
    return this.employees.get(code)?.hasSpun || false;
  }
  
  markAsSpun(code: string, prize: string): void {
    const employee = this.employees.get(code);
    if (employee) {
      employee.hasSpun = true;
      employee.wonPrize = prize;
      employee.spinTime = new Date().toISOString();
    }
  }
  
  addToHistory(record: WinHistory): void {
    this.spinHistory.push(record);
  }
  
  getHistory(): WinHistory[] {
    return [...this.spinHistory];
  }
  
  reset(): void {
    this.employees.forEach(emp => {
      emp.hasSpun = false;
      emp.wonPrize = undefined;
      emp.spinTime = undefined;
    });
    this.spinHistory = [];
  }
}

const mockStorage = new MockStorage();

/**
 * Validate employee and check if they can spin
 */
export async function validateEmployee(employeeCode: string): Promise<ValidateResponse> {
  if (CONFIG.USE_BACKEND) {
    // Real backend call
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/validateEmployee`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeCode }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Validate employee error:', error);
      return {
        valid: false,
        hasSpun: false,
        message: ERROR_MESSAGES.NETWORK_ERROR,
      };
    }
  } else {
    // Mock validation
    await delay(CONFIG.MOCK_API_DELAY);
    
    const employee = mockStorage.getEmployee(employeeCode);
    
    if (!employee) {
      return {
        valid: false,
        hasSpun: false,
        message: ERROR_MESSAGES.INVALID_EMPLOYEE_CODE,
      };
    }
    
    return {
      valid: true,
      hasSpun: employee.hasSpun,
      employeeName: employee.name,
    };
  }
}

/**
 * Execute spin and record result
 */
export async function executeSpin(
  employeeCode: string, 
  prizes: Prize[]
): Promise<SpinResponse> {
  if (CONFIG.USE_BACKEND) {
    // Real backend call with transaction
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/validateAndSpin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeCode }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Execute spin error:', error);
      return {
        success: false,
        error: ERROR_MESSAGES.NETWORK_ERROR,
      };
    }
  } else {
    // Mock spin logic
    await delay(CONFIG.MOCK_API_DELAY);
    
    // Check if already spun
    if (mockStorage.hasSpun(employeeCode)) {
      return {
        success: false,
        message: ERROR_MESSAGES.ALREADY_SPUN,
      };
    }
    
    // Select prize using algorithm
    const selectedPrize = selectPrize(prizes);
    
    if (!selectedPrize) {
      return {
        success: false,
        message: ERROR_MESSAGES.NO_PRIZES_AVAILABLE,
      };
    }
    
    // Record spin (in real backend, this would be a Firestore transaction)
    mockStorage.markAsSpun(employeeCode, selectedPrize.name);
    
    const now = new Date();
    const timeString = now.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    mockStorage.addToHistory({
      employeeCode,
      prize: selectedPrize.name,
      timestamp: timeString,
    });
    
    return {
      success: true,
      prize: selectedPrize,
    };
  }
}

/**
 * Get spin history (for admin)
 */
export async function getSpinHistory(): Promise<WinHistory[]> {
  if (CONFIG.USE_BACKEND) {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/getSpinHistory`);
      return await response.json();
    } catch (error) {
      console.error('Get history error:', error);
      return [];
    }
  } else {
    await delay(CONFIG.MOCK_API_DELAY);
    return mockStorage.getHistory();
  }
}

/**
 * Reset event (admin only)
 */
export async function resetEvent(): Promise<{ success: boolean }> {
  if (CONFIG.USE_BACKEND) {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/resetEvent`, {
        method: 'POST',
      });
      return await response.json();
    } catch (error) {
      console.error('Reset event error:', error);
      return { success: false };
    }
  } else {
    await delay(CONFIG.MOCK_API_DELAY);
    mockStorage.reset();
    return { success: true };
  }
}
