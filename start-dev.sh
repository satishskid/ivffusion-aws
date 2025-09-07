#!/bin/bash

# Script to start both development servers

echo "Starting development environment..."

# Check if processes are already running on our ports
if lsof -i :5555 > /dev/null 2>&1; then
    echo "Killing existing process on port 5555..."
    lsof -ti:5555 | xargs kill -9
fi

if lsof -i :8788 > /dev/null 2>&1; then
    echo "Killing existing process on port 8788..."
    lsof -ti:8788 | xargs kill -9
fi

# Start Wrangler server in the background
echo "Starting Wrangler server on port 8788..."
npx wrangler pages dev . --port 8788 > /tmp/wrangler.log 2>&1 &
WRANGLER_PID=$!

# Wait a moment for Wrangler to start
sleep 5

# Start Vite server
echo "Starting Vite server on port 5555..."
npm run dev > /tmp/vite.log 2>&1 &
VITE_PID=$!

echo ""
echo "Servers started:"
echo "  Wrangler (backend): http://localhost:8788 (PID: $WRANGLER_PID)"
echo "  Vite (frontend): http://localhost:5555 (PID: $VITE_PID)"
echo ""
echo "Application will be available at: http://localhost:5555"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for either process to exit
wait $WRANGLER_PID $VITE_PID

# If we get here, one of the processes has exited, so kill the other
kill $WRANGLER_PID 2>/dev/null
kill $VITE_PID 2>/dev/null