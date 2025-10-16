#!/bin/bash
# netlify-build.sh

echo "Starting custom Netlify build..."

# Install dependencies
npm ci

# Run the Next.js build
npm run build

echo "Build complete!"
