# 🔍 Frontend Debugging Guide - Blank Screen Issue

## Current Status
- ✅ Dev server running on port 3000
- ✅ All dependencies installed
- ✅ TypeScript files compiling (minor type errors don't block runtime)
- ⚠️ Blank screen issue - investigating

## Quick Fixes Applied

### 1. Created Minimal Test Component
The `main.tsx` now uses a super simple React component without any dependencies:
- No JSX (uses React.createElement)
- No external components
- Comprehensive console logging
- Error boundaries and fallback UI

### 2. Environment Type Definitions
Created `src/vite-env.d.ts` to fix TypeScript errors with `import.meta.env`

### 3. Removed Unused Imports
Fixed TypeScript warnings in:
- `CustomInput.tsx`
- `PrizeWheel.tsx`

## Testing Steps

### Step 1: Check Basic HTML
1. Open browser to: http://localhost:3000/system-check.html
2. Should show system diagnostics
3. If this fails, issue is with server setup

### Step 2: Check React Basics
1. Open browser to: http://localhost:3000/react-test.html
2. Should show React component test
3. If this fails, issue is with React library

### Step 3: Check Main App
1. Open browser to: http://localhost:3000/
2. Open browser console (F12 → Console tab)
3. Look for these logs:
   - `=== MAIN.TSX LOADING ===`
   - `🎬 main.tsx is running!`
   - `📦 React version: 18.2.0`
   - `🎯 Root element:`
   - `✅ React app mounted successfully!`

### Step 4: Check What's Rendered
In browser console, run:
```javascript
document.getElementById('root').innerHTML
```
This will show what React rendered.

## Expected Console Output

If everything works:
```
=== MAIN.TSX LOADING ===
🎬 main.tsx is running!
📦 React version: 18.2.0
🌍 Window object: object
📄 Document: object
🎯 Root element: HTMLDivElement
🎯 Root element HTML: <div id="root"></div>
🚀 Creating React root...
🎨 Rendering SimpleTest component...
🎨 SimpleTest component rendering
✅ React app mounted successfully!
⏱️ Post-render check - Root innerHTML length: [some number]
📝 Root content preview: [HTML content]
=== MAIN.TSX LOADED ===
```

## Common Issues & Solutions

### Issue 1: "Root element not found"
**Solution:** Check `index.html` has `<div id="root"></div>`

### Issue 2: Blank screen but no errors
**Solution:** 
- Clear browser cache (Cmd+Shift+R on Mac)
- Check if CSS is blocking content
- Run: `document.getElementById('root').innerHTML` in console

### Issue 3: React errors in console
**Solution:**
- Check component import paths
- Verify all dependencies installed
- Check for circular dependencies

### Issue 4: Vite build errors
**Solution:**
```bash
rm -rf node_modules
npm install
npm run dev
```

### Issue 5: Multiple servers running
**Solution:**
```bash
killall -9 node
npm run dev
```

## Next Steps Based on Test Results

### If system-check.html works but main app doesn't:
→ Issue is in React app code
→ Check console for React errors
→ Check network tab for failed module loads

### If react-test.html works but main app doesn't:
→ Issue is in our app dependencies or imports
→ Check for missing or broken npm packages
→ Check import paths in main.tsx

### If nothing works:
→ Issue is with server or environment
→ Check Node version: `node -v` (should be 14+)
→ Check npm version: `npm -v`
→ Reinstall dependencies

## Browser Console Commands

```javascript
// Check if React loaded
console.log('React:', typeof React !== 'undefined' ? 'loaded' : 'not loaded');

// Check if root element exists
console.log('Root:', document.getElementById('root'));

// Check what's in root
console.log('Root content:', document.getElementById('root').innerHTML);

// Check for errors in body
console.log('Body:', document.body.innerHTML);

// Check loaded scripts
Array.from(document.scripts).forEach(s => console.log(s.src));
```

## Files Modified for Debugging

1. **src/main.tsx**
   - Simplified to use React.createElement (no JSX)
   - Added comprehensive logging
   - Added error boundary
   - Added fallback error UI

2. **src/vite-env.d.ts**
   - Added TypeScript definitions for import.meta.env

3. **public/react-test.html**
   - Standalone React test (no build required)

4. **public/system-check.html**
   - Server and environment diagnostics

## Current Component Hierarchy

```
main.tsx
└── SimpleTest (minimal component)
    └── Just plain HTML via React.createElement
```

## What to Check in Browser DevTools

### Console Tab
- Look for error messages (red text)
- Look for our debug logs (🎬, 🎯, ✅)
- Check if main.tsx is loading

### Network Tab
- Check if main.tsx is loaded (should be 200 OK)
- Check if index.css is loaded
- Check for any 404 or 500 errors

### Elements Tab
- Inspect `<div id="root">`
- Check if it has content
- Look for style issues (display: none, etc.)

### Sources Tab
- Check if src/main.tsx appears
- Set breakpoint on first line
- Step through to see where it fails

## Recovery Commands

If all else fails:
```bash
# Full reset
cd "/Users/vienguyenvanphu/Downloads/Wheel of Name TC"
killall -9 node
rm -rf node_modules package-lock.json
npm install
npm run dev
```

## Contact Points

- Dev server: http://localhost:3000/
- System check: http://localhost:3000/system-check.html
- React test: http://localhost:3000/react-test.html

---

**Last Updated:** $(date)
**Status:** Debugging in progress
