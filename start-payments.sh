#!/bin/bash

# Terrarium Payments Provider - Start Script
# Serves on Tailnet: localhost:3005 (backend), localhost:3006 (frontend)

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/providers/payments/backend"
FRONTEND_DIR="$SCRIPT_DIR/providers/payments/frontend"

echo "🌿 Starting Terrarium Payments Provider..."

# Ensure state directory exists
mkdir -p "$SCRIPT_DIR/providers/payments/state"

# Start backend
echo "   Starting backend on localhost:3005..."
cd "$BACKEND_DIR"
PORT=3005 HOST=localhost node server.js &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"

# Wait for backend to be ready
sleep 2

# Start frontend
echo "   Starting frontend on localhost:3006..."
cd "$FRONTEND_DIR"
npm run dev -- --host localhost --port 3006 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

echo ""
echo "✅ Payments Provider running!"
echo "   Frontend: http://localhost:3006"
echo "   Backend:  http://localhost:3005"
echo ""
echo "   Backend PID:  $BACKEND_PID"
echo "   Frontend PID: $FRONTEND_PID"
echo ""
echo "To stop:"
echo "   ./stop-payments.sh  (or kill $BACKEND_PID $FRONTEND_PID)"
echo ""

# Save PIDs to file for easy cleanup
echo "$BACKEND_PID" > /tmp/terrarium-payments-backend.pid
echo "$FRONTEND_PID" > /tmp/terrarium-payments-frontend.pid

# Wait for both processes
wait
