// ==========================================
// FIREBASE CLOUD FUNCTIONS - LUCKY SPIN
// ==========================================

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();

// ==========================================
// TYPES
// ==========================================

interface Prize {
  id?: string;
  name: string;
  color: string;
  probability: number;
  totalQuantity: number;
  remaining: number;
  image?: string;
  active: boolean;
}

interface Employee {
  employeeCode: string;
  name?: string;
  department?: string;
  hasSpun: boolean;
  wonPrize?: string;
  spinTime?: admin.firestore.Timestamp;
  createdAt: admin.firestore.Timestamp;
}

// ==========================================
// HELPER: SELECT PRIZE WITH WEIGHTED RANDOM
// ==========================================

function selectPrize(prizes: Prize[]): Prize | null {
  const availablePrizes = prizes.filter((p) => p.remaining > 0 && p.active);

  if (availablePrizes.length === 0) {
    return null;
  }

  const totalProbability = availablePrizes.reduce(
    (sum, p) => sum + p.probability,
    0
  );

  if (totalProbability === 0) {
    const randomIndex = Math.floor(Math.random() * availablePrizes.length);
    return availablePrizes[randomIndex];
  }

  const random = Math.random();
  let cumulativeProbability = 0;

  for (const prize of availablePrizes) {
    cumulativeProbability += prize.probability / totalProbability;
    if (random < cumulativeProbability) {
      return prize;
    }
  }

  return availablePrizes[availablePrizes.length - 1];
}

// ==========================================
// FUNCTION 1: VALIDATE EMPLOYEE
// ==========================================

export const validateEmployee = functions.https.onRequest(
  async (req, res) => {
    // Enable CORS
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }

    if (req.method !== "POST") {
      res.status(405).json({error: "Method not allowed"});
      return;
    }

    try {
      const {employeeCode} = req.body;

      if (!employeeCode) {
        res.status(400).json({
          valid: false,
          hasSpun: false,
          message: "Vui lòng nhập mã nhân viên",
        });
        return;
      }

      // Check employee exists
      const employeeDoc = await db
        .collection("employees")
        .doc(employeeCode)
        .get();

      if (!employeeDoc.exists) {
        res.status(200).json({
          valid: false,
          hasSpun: false,
          message: "Mã nhân viên không hợp lệ",
        });
        return;
      }

      const employee = employeeDoc.data() as Employee;

      res.status(200).json({
        valid: true,
        hasSpun: employee.hasSpun,
        employeeName: employee.name || undefined,
      });
    } catch (error) {
      console.error("Validate employee error:", error);
      res.status(500).json({
        valid: false,
        hasSpun: false,
        message: "Lỗi server",
      });
    }
  }
);

// ==========================================
// FUNCTION 2: VALIDATE AND SPIN (ATOMIC)
// ==========================================

export const validateAndSpin = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({error: "Method not allowed"});
    return;
  }

  try {
    const {employeeCode} = req.body;

    if (!employeeCode) {
      res.status(400).json({
        success: false,
        message: "Vui lòng nhập mã nhân viên",
      });
      return;
    }

    // Check event is active
    const configDoc = await db.collection("config").doc("settings").get();
    if (configDoc.exists) {
      const config = configDoc.data();
      if (!config?.eventActive) {
        res.status(200).json({
          success: false,
          message: "Sự kiện chưa được kích hoạt",
        });
        return;
      }
    }

    // Run transaction to ensure atomicity
    const result = await db.runTransaction(async (transaction) => {
      // 1. Check employee exists and hasn't spun
      const employeeRef = db.collection("employees").doc(employeeCode);
      const employeeDoc = await transaction.get(employeeRef);

      if (!employeeDoc.exists) {
        throw new Error("INVALID_EMPLOYEE");
      }

      const employee = employeeDoc.data() as Employee;

      if (employee.hasSpun) {
        throw new Error("ALREADY_SPUN");
      }

      // 2. Get all prizes
      const prizesSnapshot = await transaction.get(db.collection("prizes"));
      const prizes: Prize[] = [];

      prizesSnapshot.forEach((doc) => {
        prizes.push({id: doc.id, ...doc.data()} as Prize);
      });

      // 3. Select prize
      const selectedPrize = selectPrize(prizes);

      if (!selectedPrize || !selectedPrize.id) {
        throw new Error("NO_PRIZES");
      }

      // 4. Update prize remaining
      const prizeRef = db.collection("prizes").doc(selectedPrize.id);
      transaction.update(prizeRef, {
        remaining: admin.firestore.FieldValue.increment(-1),
      });

      // 5. Mark employee as spun
      transaction.update(employeeRef, {
        hasSpun: true,
        wonPrize: selectedPrize.name,
        spinTime: admin.firestore.FieldValue.serverTimestamp(),
      });

      // 6. Add to spin history
      const historyRef = db.collection("spinHistory").doc();
      transaction.set(historyRef, {
        employeeCode,
        employeeName: employee.name || "",
        prize: selectedPrize.name,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });

      // 7. Update total spins in config
      const configRef = db.collection("config").doc("settings");
      transaction.update(configRef, {
        totalSpins: admin.firestore.FieldValue.increment(1),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return selectedPrize;
    });

    res.status(200).json({
      success: true,
      prize: result,
    });
  } catch (error: any) {
    console.error("Validate and spin error:", error);

    if (error.message === "INVALID_EMPLOYEE") {
      res.status(200).json({
        success: false,
        message: "Mã nhân viên không hợp lệ",
      });
      return;
    }

    if (error.message === "ALREADY_SPUN") {
      res.status(200).json({
        success: false,
        message: "Bạn đã quay thưởng rồi",
      });
      return;
    }

    if (error.message === "NO_PRIZES") {
      res.status(200).json({
        success: false,
        message: "Không còn giải thưởng",
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: "Lỗi server",
    });
  }
});

// ==========================================
// FUNCTION 3: SEED EMPLOYEES (ADMIN ONLY)
// ==========================================

export const seedEmployees = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({error: "Method not allowed"});
    return;
  }

  try {
    const {employees, adminKey} = req.body;

    // Simple admin verification (in production, use Firebase Auth)
    if (adminKey !== "ADMIN-KEY-2025") {
      res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    if (!employees || !Array.isArray(employees)) {
      res.status(400).json({
        success: false,
        message: "Invalid employee data",
      });
      return;
    }

    // Batch write
    const batch = db.batch();

    employees.forEach((emp: any) => {
      const employeeRef = db.collection("employees").doc(emp.employeeCode);
      batch.set(employeeRef, {
        employeeCode: emp.employeeCode,
        name: emp.name || "",
        department: emp.department || "",
        hasSpun: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    await batch.commit();

    res.status(200).json({
      success: true,
      count: employees.length,
      message: `Đã seed ${employees.length} nhân viên`,
    });
  } catch (error) {
    console.error("Seed employees error:", error);
    res.status(500).json({
      success: false,
      error: "Lỗi server",
    });
  }
});

// ==========================================
// FUNCTION 4: SEED PRIZES (ADMIN ONLY)
// ==========================================

export const seedPrizes = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({error: "Method not allowed"});
    return;
  }

  try {
    const {prizes, adminKey} = req.body;

    if (adminKey !== "ADMIN-KEY-2025") {
      res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    if (!prizes || !Array.isArray(prizes)) {
      res.status(400).json({
        success: false,
        message: "Invalid prize data",
      });
      return;
    }

    // Validate total probability
    const totalProb = prizes.reduce((sum: number, p: any) =>
      sum + p.probability, 0);
    if (Math.abs(totalProb - 1) > 0.01) {
      res.status(400).json({
        success: false,
        message: `Tổng tỷ lệ phải = 100% (hiện tại: ${(totalProb * 100).toFixed(1)}%)`,
      });
      return;
    }

    // Batch write
    const batch = db.batch();

    prizes.forEach((prize: any) => {
      const prizeRef = db.collection("prizes").doc();
      batch.set(prizeRef, {
        name: prize.name,
        color: prize.color,
        probability: prize.probability,
        totalQuantity: prize.totalQuantity || prize.remaining,
        remaining: prize.remaining,
        image: prize.image || "",
        active: prize.active !== false,
      });
    });

    await batch.commit();

    res.status(200).json({
      success: true,
      count: prizes.length,
      message: `Đã seed ${prizes.length} giải thưởng`,
    });
  } catch (error) {
    console.error("Seed prizes error:", error);
    res.status(500).json({
      success: false,
      error: "Lỗi server",
    });
  }
});

// ==========================================
// FUNCTION 5: INITIALIZE CONFIG
// ==========================================

export const initConfig = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({error: "Method not allowed"});
    return;
  }

  try {
    const {adminKey} = req.body;

    if (adminKey !== "ADMIN-KEY-2025") {
      res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    await db.collection("config").doc("settings").set({
      eventActive: true,
      eventName: "Lucky Spin 2025",
      totalSpins: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    res.status(200).json({
      success: true,
      message: "Config initialized",
    });
  } catch (error) {
    console.error("Init config error:", error);
    res.status(500).json({
      success: false,
      error: "Lỗi server",
    });
  }
});

// ==========================================
// FUNCTION 6: TOGGLE EVENT
// ==========================================

export const toggleEvent = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({error: "Method not allowed"});
    return;
  }

  try {
    const {active, adminKey} = req.body;

    if (adminKey !== "ADMIN-KEY-2025") {
      res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    await db.collection("config").doc("settings").update({
      eventActive: active,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    res.status(200).json({
      success: true,
      message: active ? "Event đã được bật" : "Event đã được tắt",
    });
  } catch (error) {
    console.error("Toggle event error:", error);
    res.status(500).json({
      success: false,
      error: "Lỗi server",
    });
  }
});
