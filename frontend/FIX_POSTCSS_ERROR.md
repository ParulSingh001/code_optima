# Fix for PostCSS/Tailwind Configuration Error

If you're getting a PostCSS config error, follow these steps:

## Solution

1. **Delete node_modules and package-lock.json:**
   ```powershell
   Remove-Item -Path "node_modules" -Recurse -Force
   Remove-Item -Path "package-lock.json" -Force
   ```

2. **Reinstall dependencies:**
   ```powershell
   npm install
   ```

3. **Clear Vite cache:**
   ```powershell
   Remove-Item -Path ".vite" -Recurse -Force -ErrorAction SilentlyContinue
   ```

4. **Start the dev server:**
   ```powershell
   npm run dev
   ```

## What was fixed

- Updated `package.json` to remove unnecessary devDependencies
- Ensured `postcss.config.js` uses proper ES module syntax (export default)
- Ensured `tailwind.config.js` uses proper ES module syntax

## If you still have issues

Run this command to clear npm cache:
```powershell
npm cache clean --force
```

Then try again:
```powershell
npm install
npm run dev
```
