#!/bin/bash

# Terrarium Workspace Provider - Start Script
# Serves on Tailnet: 100.103.135.11:3003 (backend), 100.103.135.11:3004 (frontend)

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/providers/workspace/backend"
FRONTEND_DIR="$SCRIPT_DIR/providers/workspace/frontend"

echo "🌿 Starting Terrarium Workspace Provider..."

# Ensure state directory exists
mkdir -p "$SCRIPT_DIR/providers/workspace/state"

# Start backend
echo "   Starting backend on 100.103.135.11:3003..."
cd "$BACKEND_DIR"
PORT=3003 HOST=100.103.135.11 node server.js &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"

# Wait for backend to be ready
sleep 2

# Start frontend
echo "   Starting frontend on 100.103.135.11:3004..."
cd "$FRONTEND_DIR"
npm run dev -- --host 100.103.135.11 --port 3004 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

echo ""
echo "✅ Workspace Provider running!"
echo "   Frontend: http://100.103.135.11:3004"
echo "   Backend:  http://100.103.135.11:3003"
echo ""
echo "   Backend PID:  $BACKEND_PID"
echo "   Frontend PID: $FRONTEND_PID"
echo ""
echo "To stop:"
echo "   ./stop-workspace.sh  (or kill $BACKEND_PID $FRONTEND_PID)"
echo ""

# Save PIDs to file for easy cleanup
echo "$BACKEND_PID" > /tmp/terrarium-workspace-backend.pid
echo "$FRONTEND_PID" > /tmp/terrarium-workspace-frontend.pid

# Wait for both processes
wait
