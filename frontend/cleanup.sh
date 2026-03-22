#!/bin/bash

# Cleanup script for CodeOptima frontend
# Removes old files that are no longer used in the Vite setup

echo "🧹 Cleaning up old files..."

# Remove old entry points
rm -f src/App.js
rm -f src/index.js

# Remove all old CSS files from components
rm -f src/components/*.css

# Remove all old CSS files from pages  
rm -f src/pages/*.css

# Remove root CSS files that are no longer needed
rm -f src/App.css

# Remove TypeScript config (not needed for Vite)
rm -f tsconfig.json

# Remove this cleanup script itself
rm -f cleanup.sh

echo "✅ Cleanup complete!"
echo "📝 Your project is now using:"
echo "   - Vite as the build tool"
echo "   - React 18"
echo "   - Tailwind CSS for styling"
echo "   - JSX for all components"
