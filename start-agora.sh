#!/bin/bash
# Quick Start Script for Agora Video Call

echo "🎥 Agora Video Call - Quick Start"
echo "=================================="
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local file not found!"
    echo ""
    echo "Create .env.local with your Agora credentials:"
    echo ""
    echo "AGORA_APP_ID=your_app_id_here"
    echo "AGORA_APP_CERTIFICATE=your_app_certificate_here"
    echo "VITE_AGORA_APP_ID=your_app_id_here"
    echo "VITE_TOKEN_SERVER=http://localhost:5000"
    echo ""
    read -p "Press Enter after creating .env.local..."
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

echo "🚀 Starting services..."
echo ""

# Start backend server
echo "Starting backend server on port 5000..."
node server.cjs &
SERVER_PID=$!

# Give server time to start
sleep 2

# Start frontend dev server
echo "Starting frontend dev server..."
npm run dev &
FRONTEND_PID=$!

trap 'echo "Stopping services..."; kill $SERVER_PID $FRONTEND_PID 2>/dev/null; wait $SERVER_PID $FRONTEND_PID 2>/dev/null; exit' INT TERM EXIT

echo ""
echo "✅ Services started successfully!"
echo ""
echo "🌐 Open your browser to:"
echo "   http://localhost:5173"
echo ""
echo "📝 Press Ctrl+C to stop all services"
echo ""

# Wait for interruption
wait
