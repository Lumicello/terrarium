#!/bin/bash

# Terrarium Git Platform Provider - Start Script
# Serves on Tailnet: 100.103.135.11:3001 (backend), 100.103.135.11:3002 (frontend)

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/providers/git-platform/backend"
FRONTEND_DIR="$SCRIPT_DIR/providers/git-platform/frontend"

echo "🌿 Starting Terrarium Git Platform Provider..."

# Ensure state directory exists
mkdir -p "$SCRIPT_DIR/providers/git-platform/state"

# Start backend
echo "   Starting backend on 100.103.135.11:3001..."
cd "$BACKEND_DIR"
PORT=3001 HOST=100.103.135.11 node server.js &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"

# Wait for backend to be ready
sleep 2

# Start frontend
echo "   Starting frontend on 100.103.135.11:3002..."
cd "$FRONTEND_DIR"
npm run dev -- --host 100.103.135.11 --port 3002 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

echo ""
echo "✅ Git Platform Provider running!"
echo "   Frontend: http://100.103.135.11:3002"
echo "   Backend:  http://100.103.135.11:3001"
echo ""
echo "   Backend PID:  $BACKEND_PID"
echo "   Frontend PID: $FRONTEND_PID"
echo ""
echo "To stop:"
echo "   ./stop-git-platform.sh  (or kill $BACKEND_PID $FRONTEND_PID)"
echo ""

# Save PIDs to file for easy cleanup
echo "$BACKEND_PID" > /tmp/terrarium-git-platform-backend.pid
echo "$FRONTEND_PID" > /tmp/terrarium-git-platform-frontend.pid

# Wait for both processes
wait
