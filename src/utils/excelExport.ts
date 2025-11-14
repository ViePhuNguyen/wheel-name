// ==========================================
// EXCEL EXPORT - Export utilities
// ==========================================

import * as XLSX from 'xlsx';
import { CONFIG } from './constants';
import type { WinHistory, Prize } from '../types';

/**
 * Export win history to Excel file
 */
export function exportWinHistoryToExcel(history: WinHistory[]): void {
  if (history.length === 0) {
    console.warn('No history to export');
    return;
  }
  
  // Prepare data
  const data = history.map((win, index) => ({
    'STT': index + 1,
    'Mã nhân viên': win.employeeCode,
    'Tên nhân viên': win.employeeName || '-',
    'Giải thưởng': win.prize,
    'Thời gian': win.timestamp
  }));
  
  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Auto-size columns
  const maxWidth = data.reduce((w: number[], r: any) => {
    return Object.keys(r).map((k, i) => {
      const value = r[k] ? r[k].toString() : '';
      return Math.max(w[i] || 10, value.length + 2);
    });
  }, []);
  
  worksheet['!cols'] = maxWidth.map((w: number) => ({ wch: Math.min(w, 50) })); // Max 50 chars
  
  // Create workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Lịch sử trúng thưởng');
  
  // Generate filename
  const date = new Date().toISOString().split('T')[0];
  const fileName = `${CONFIG.EXCEL_FILE_PREFIX}${date}.xlsx`;
  
  // Export file
  XLSX.writeFile(workbook, fileName);
  
  console.log(`✅ Exported ${history.length} records to ${fileName}`);
}

/**
 * Export prize summary to Excel
 */
export function exportPrizeSummaryToExcel(prizes: Prize[], history: WinHistory[]): void {
  // Count wins per prize
  const winCount = new Map<string, number>();
  history.forEach(h => {
    winCount.set(h.prize, (winCount.get(h.prize) || 0) + 1);
  });
  
  // Prepare summary data
  const data = prizes.map((prize, index) => ({
    'STT': index + 1,
    'Tên giải': prize.name,
    'Tổng số lượng': prize.totalQuantity,
    'Đã trao': winCount.get(prize.name) || 0,
    'Còn lại': prize.remaining,
    'Tỷ lệ': `${(prize.probability * 100).toFixed(1)}%`,
    'Màu sắc': prize.color,
  }));
  
  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Auto-size columns
  const colWidths = [5, 20, 15, 10, 10, 10, 10];
  worksheet['!cols'] = colWidths.map(w => ({ wch: w }));
  
  // Create workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Tổng hợp giải thưởng');
  
  // Generate filename
  const date = new Date().toISOString().split('T')[0];
  const fileName = `Tong_hop_giai_thuong_${date}.xlsx`;
  
  // Export file
  XLSX.writeFile(workbook, fileName);
  
  console.log(`✅ Exported prize summary to ${fileName}`);
}

/**
 * Import employees from Excel file
 */
export function parseEmployeeExcelFile(file: File): Promise<Array<{ employeeCode: string; name?: string; department?: string }>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);
        
        // Map columns to employee data
        const employees = json.map((row: any) => ({
          employeeCode: row['Mã NV'] || row['employeeCode'] || row['code'] || '',
          name: row['Họ tên'] || row['name'] || row['Name'] || '',
          department: row['Phòng ban'] || row['department'] || row['Department'] || '',
        })).filter(emp => emp.employeeCode.trim() !== '');
        
        resolve(employees);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsBinaryString(file);
  });
}
