#!/bin/bash

# Script to stop the development servers

echo "Stopping development servers..."

# Kill processes on ports 5555 and 8788
echo "Killing processes on ports 5555 and 8788..."
lsof -ti:5555 | xargs kill -9 2>/dev/null
lsof -ti:8788 | xargs kill -9 2>/dev/null

echo "Development servers stopped."