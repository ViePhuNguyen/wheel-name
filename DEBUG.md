# 🔍 DEBUG GUIDE - LUCKY SPIN

## Vấn đề hiện tại
- Frontend không hiển thị gì trên browser (blank screen)
- Server đang chạy OK (port 3002)
- HTML được serve thành công
- CSS được compile OK

## Các bước debug

### 1. Test React cơ bản
```tsx
// src/main.tsx - Đổi import thành:
import DebugApp from './DebugApp.tsx';
// Render: <DebugApp />
```
✅ Nếu thấy màu tím với text "React is Working!" → React OK
❌ Nếu vẫn blank → Vấn đề ở React/Vite setup

### 2. Test SimpleApp
```tsx
// src/main.tsx
import SimpleApp from './SimpleApp.tsx';
// Render: <SimpleApp />
```
✅ Nếu thấy button counter → Basic React OK  
❌ Nếu blank → Check console errors

### 3. Test Toast (Sonner)
```tsx
// src/main.tsx
import TestToast from './TestToast.tsx';
// Render: <TestToast />
```
✅ Click buttons → Toast hiển thị → Son ner OK
❌ Không toast → Check sonner installation

### 4. Test Full App
```tsx
// src/main.tsx
import App from './App.tsx';
// Render: <App />
```

## Kiểm tra trong browser console

Mở DevTools (F12) và xem:
1. **Console logs:**
   - `🎬 main.tsx is running!`
   - `📦 React version: 18.x.x`
   - `🎯 Root element: <div id="root"></div>`
   - `✅ React app mounted!`

2. **Network tab:**
   - Check xem `main.tsx` có load không
   - Check `index.css` có load không

3. **Elements tab:**
   - Check xem `<div id="root">` có children không

## Possible Issues & Solutions

### Issue 1: Blank screen, no console logs
**Problem:** JavaScript không chạy
**Fix:**
```bash
# Clear cache và restart
rm -rf node_modules/.vite
npm run dev
```

### Issue 2: Console logs OK but blank screen
**Problem:** Component render lỗi
**Fix:** Check React component có return JSX không

### Issue 3: Error: "Cannot find module..."
**Problem:** Missing dependencies
**Fix:**
```bash
npm install
```

### Issue 4: CSS không load
**Problem:** Tailwind config
**Fix:** Check `tailwind.config.js` và `postcss.config.cjs`

## Current Setup
- ✅ Vite: v5.2.0
- ✅ React: v18.2.0  
- ✅ TypeScript: v5.2.2
- ✅ Tailwind: v3.4.18
- ✅ Sonner: v1.7.4

## Files đã tạo để test
- `src/DebugApp.tsx` - Test React cơ bản
- `src/SimpleApp.tsx` - Test React hooks
- `src/TestToast.tsx` - Test Sonner
- `public/system-check.html` - Test system

## Đang test: DebugApp
Current main.tsx đang render `DebugApp`.

Nếu thấy trang tím với "React is Working!" → Tiếp tục test App
Nếu không thấy → Vấn đề nghiêm trọng hơn

## Next Steps
1. Xác nhận DebugApp hiển thị
2. Test từng component một
3. Identify component nào gây lỗi
4. Fix hoặc isolate lỗi
