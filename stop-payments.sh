#!/bin/bash

# Terrarium Payments Provider - Stop Script

echo "🛑 Stopping Terrarium Payments Provider..."

if [ -f /tmp/terrarium-payments-backend.pid ]; then
    BACKEND_PID=$(cat /tmp/terrarium-payments-backend.pid)
    echo "   Stopping backend (PID: $BACKEND_PID)..."
    kill $BACKEND_PID 2>/dev/null || echo "   Backend already stopped"
    rm /tmp/terrarium-payments-backend.pid
fi

if [ -f /tmp/terrarium-payments-frontend.pid ]; then
    FRONTEND_PID=$(cat /tmp/terrarium-payments-frontend.pid)
    echo "   Stopping frontend (PID: $FRONTEND_PID)..."
    kill $FRONTEND_PID 2>/dev/null || echo "   Frontend already stopped"
    rm /tmp/terrarium-payments-frontend.pid
fi

# Kill any remaining node processes on these ports
echo "   Cleaning up any remaining processes..."
lsof -ti:3005 | xargs kill -9 2>/dev/null || true
lsof -ti:3006 | xargs kill -9 2>/dev/null || true

echo "✅ Stopped"
