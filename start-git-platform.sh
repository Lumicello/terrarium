#!/bin/bash

# Terrarium Git Platform Provider - Start Script
# Serves on Tailnet: localhost:3001 (backend), localhost:3002 (frontend)

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/providers/git-platform/backend"
FRONTEND_DIR="$SCRIPT_DIR/providers/git-platform/frontend"

echo "🌿 Starting Terrarium Git Platform Provider..."

# Ensure state directory exists
mkdir -p "$SCRIPT_DIR/providers/git-platform/state"

# Start backend
echo "   Starting backend on localhost:3001..."
cd "$BACKEND_DIR"
PORT=3001 HOST=localhost node server.js &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"

# Wait for backend to be ready
sleep 2

# Start frontend
echo "   Starting frontend on localhost:3002..."
cd "$FRONTEND_DIR"
npm run dev -- --host localhost --port 3002 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

echo ""
echo "✅ Git Platform Provider running!"
echo "   Frontend: http://localhost:3002"
echo "   Backend:  http://localhost:3001"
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
