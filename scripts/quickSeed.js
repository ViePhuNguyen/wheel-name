#!/usr/bin/env node

/**
 * QUICK SEED SCRIPT
 * Seed employees and prizes to Firestore emulator
 * Usage: node scripts/quickSeed.js
 */

const EMULATOR_HOST = 'http://127.0.0.1:5001/lucky-spin-demo/us-central1';
const ADMIN_KEY = 'ADMIN-KEY-2025';

// Sample employees
const employees = [
  { employeeCode: '649', name: 'Nguyễn Văn A', department: 'IT' },
  { employeeCode: '100', name: 'Trần Thị B', department: 'HR' },
  { employeeCode: '101', name: 'Lê Văn C', department: 'Sales' },
  { employeeCode: '102', name: 'Phạm Thị D', department: 'Marketing' },
  { employeeCode: '103', name: 'Hoàng Văn E', department: 'IT' },
  { employeeCode: '104', name: 'Vũ Thị F', department: 'Finance' },
  { employeeCode: '105', name: 'Đặng Văn G', department: 'IT' },
  { employeeCode: '106', name: 'Bùi Thị H', department: 'HR' },
  { employeeCode: '107', name: 'Ngô Văn I', department: 'Sales' },
  { employeeCode: '108', name: 'Lý Thị J', department: 'Marketing' },
  { employeeCode: '109', name: 'Trương Văn K', department: 'IT' },
  { employeeCode: '110', name: 'Phan Thị L', department: 'Finance' },
];

// Sample prizes
const prizes = [
  { 
    name: 'Voucher 100k', 
    color: '#3B82F6', 
    probability: 0.25, 
    totalQuantity: 10,
    remaining: 10
  },
  { 
    name: 'Áo thun', 
    color: '#10B981', 
    probability: 0.10, 
    totalQuantity: 5,
    remaining: 5
  },
  { 
    name: 'Sticker', 
    color: '#F59E0B', 
    probability: 0.60, 
    totalQuantity: 100,
    remaining: 100
  },
  { 
    name: 'Mũ', 
    color: '#EF4444', 
    probability: 0.05, 
    totalQuantity: 3,
    remaining: 3
  }
];

async function seedData() {
  console.log('🌱 Starting seed process...\n');

  try {
    // 1. Init config
    console.log('📝 Initializing config...');
    const configRes = await fetch(`${EMULATOR_HOST}/initConfig`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminKey: ADMIN_KEY })
    });
    const configData = await configRes.json();
    console.log('✅ Config:', configData.message || 'Done');

    // 2. Seed employees
    console.log('\n👥 Seeding employees...');
    const empRes = await fetch(`${EMULATOR_HOST}/seedEmployees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employees, adminKey: ADMIN_KEY })
    });
    const empData = await empRes.json();
    console.log('✅ Employees:', empData.message || `Seeded ${employees.length} employees`);

    // 3. Seed prizes
    console.log('\n🎁 Seeding prizes...');
    const prizeRes = await fetch(`${EMULATOR_HOST}/seedPrizes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prizes, adminKey: ADMIN_KEY })
    });
    const prizeData = await prizeRes.json();
    console.log('✅ Prizes:', prizeData.message || `Seeded ${prizes.length} prizes`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`  - ${employees.length} employees`);
    console.log(`  - ${prizes.length} prizes`);
    console.log(`  - Event is ACTIVE`);
    console.log('\n🚀 You can now test the app!');

  } catch (error) {
    console.error('\n❌ Seed failed:', error.message);
    console.error('\nMake sure Firebase emulators are running:');
    console.error('  cd functions && npm run serve');
  }
}

// Run
seedData();
