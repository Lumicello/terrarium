#!/bin/bash

# Terrarium Git Platform Provider - Stop Script

echo "🛑 Stopping Terrarium Git Platform Provider..."

if [ -f /tmp/terrarium-git-platform-backend.pid ]; then
    BACKEND_PID=$(cat /tmp/terrarium-git-platform-backend.pid)
    echo "   Stopping backend (PID: $BACKEND_PID)..."
    kill $BACKEND_PID 2>/dev/null || echo "   Backend already stopped"
    rm /tmp/terrarium-git-platform-backend.pid
fi

if [ -f /tmp/terrarium-git-platform-frontend.pid ]; then
    FRONTEND_PID=$(cat /tmp/terrarium-git-platform-frontend.pid)
    echo "   Stopping frontend (PID: $FRONTEND_PID)..."
    kill $FRONTEND_PID 2>/dev/null || echo "   Frontend already stopped"
    rm /tmp/terrarium-git-platform-frontend.pid
fi

# Kill any remaining node processes on these ports
echo "   Cleaning up any remaining processes..."
lsof -ti:3001 | xargs kill -9 2>/dev/null || true
lsof -ti:3002 | xargs kill -9 2>/dev/null || true

echo "✅ Stopped"
