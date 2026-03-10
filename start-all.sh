#!/bin/bash

# Terrarium - Start All Providers
# Starts all 3 provider backends and frontends on localhost

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🌿 Starting all Terrarium providers..."
echo ""

# Ensure state directories exist
mkdir -p "$SCRIPT_DIR/providers/git-platform/state"
mkdir -p "$SCRIPT_DIR/providers/workspace/state"
mkdir -p "$SCRIPT_DIR/providers/payments/state"

# Start git-platform backend
echo "   [git-platform] Starting backend on localhost:3001..."
cd "$SCRIPT_DIR/providers/git-platform/backend"
PORT=3001 HOST=localhost node server.js &
GP_BACKEND_PID=$!

# Start workspace backend
echo "   [workspace]    Starting backend on localhost:3003..."
cd "$SCRIPT_DIR/providers/workspace/backend"
PORT=3003 HOST=localhost node server.js &
WS_BACKEND_PID=$!

# Start payments backend
echo "   [payments]     Starting backend on localhost:3005..."
cd "$SCRIPT_DIR/providers/payments/backend"
PORT=3005 HOST=localhost node server.js &
PM_BACKEND_PID=$!

sleep 2

# Start git-platform frontend
echo "   [git-platform] Starting frontend on localhost:3002..."
cd "$SCRIPT_DIR/providers/git-platform/frontend"
npx vite --host localhost --port 3002 &
GP_FRONTEND_PID=$!

# Start workspace frontend
echo "   [workspace]    Starting frontend on localhost:3004..."
cd "$SCRIPT_DIR/providers/workspace/frontend"
npx vite --host localhost --port 3004 &
WS_FRONTEND_PID=$!

# Start payments frontend
echo "   [payments]     Starting frontend on localhost:3006..."
cd "$SCRIPT_DIR/providers/payments/frontend"
npx vite --host localhost --port 3006 &
PM_FRONTEND_PID=$!

echo ""
echo "✅ All Terrarium providers starting!"
echo ""
echo "   Git Platform:  http://localhost:3002  (API: http://localhost:3001)"
echo "   Workspace:     http://localhost:3004  (API: http://localhost:3003)"
echo "   Payments:      http://localhost:3006  (API: http://localhost:3005)"
echo ""
echo "   Press Ctrl+C to stop all providers."
echo ""

# Save all PIDs
echo "$GP_BACKEND_PID $GP_FRONTEND_PID $WS_BACKEND_PID $WS_FRONTEND_PID $PM_BACKEND_PID $PM_FRONTEND_PID" > /tmp/terrarium-all.pids

# Cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping all Terrarium providers..."
    kill $GP_BACKEND_PID $GP_FRONTEND_PID $WS_BACKEND_PID $WS_FRONTEND_PID $PM_BACKEND_PID $PM_FRONTEND_PID 2>/dev/null
    echo "   Done."
}
trap cleanup EXIT

wait
