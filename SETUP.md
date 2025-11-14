# Quick Setup Guide

## 1. Start Firebase Emulators

```bash
cd functions
npm run serve
```

Wait for:
```
✔  functions[us-central1-validateEmployee]: http function initialized (http://127.0.0.1:5001/...)
✔  functions[us-central1-validateAndSpin]: http function initialized (http://127.0.0.1:5001/...)
```

## 2. Seed Data (in another terminal)

```bash
node scripts/quickSeed.js
```

## 3. Start Frontend

```bash
npm run dev
```

## 4. Test

1. Login with: `649` or `100-110`
2. Spin wheel
3. Login as admin: `ADMIN-KEY-2025`
4. Check dashboard

## Functions Available

- **validateEmployee** - Check if employee exists
- **validateAndSpin** - Execute spin with atomic transaction
- **seedEmployees** - Seed employee list
- **seedPrizes** - Seed prize list
- **initConfig** - Initialize event config
- **toggleEvent** - Enable/disable event

## Troubleshooting

**Port already in use:**
```bash
# Kill process on port 5001
lsof -ti:5001 | xargs kill -9
```

**Functions not found:**
```bash
cd functions
npm run build
```
