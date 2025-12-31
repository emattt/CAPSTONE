#!/bin/bash

echo "=========================================="
echo "Starting PULSESTEP System"
echo "=========================================="

# Navigate to project directory
cd /home/capstone/CAPSTONE

# Stop any existing processes
echo "Stopping any existing processes..."
sudo pkill -f hardware_monitor.py 2>/dev/null
sudo pkill -f piezo_mcp3008.py 2>/dev/null
pkill -f "npm run dev" 2>/dev/null

sleep 2

# Start Port Status Monitor
echo "Starting Port Status Monitor..."
sudo python3 hardware_monitor.py > /tmp/hardware_monitor.log 2>&1 &
echo "✓ Port Monitor started (PID: $!)"

sleep 1

# Start Piezo Voltage Monitor
echo "Starting Piezo Voltage Monitor..."
sudo /home/capstone/capstone_env/bin/python3 piezo_mcp3008.py > /tmp/piezo_monitor.log 2>&1 &
echo "✓ Piezo Monitor started (PID: $!)"

sleep 1

# Start React Web Application
echo "Starting React Web Application..."
cd /home/capstone/CAPSTONE/kiosk
npm run dev -- --host > /tmp/react_app.log 2>&1 &
echo "✓ React App started (PID: $!)"

sleep 3

echo ""
echo "=========================================="
echo "PULSESTEP System Started Successfully!"
echo "=========================================="
echo "Access your app at: http://192.168.1.90:5173/"
echo ""
echo "Logs available at:"
echo "  - Port Monitor: /tmp/hardware_monitor.log"
echo "  - Piezo Monitor: /tmp/piezo_monitor.log"
echo "  - React App: /tmp/react_app.log"
echo ""
echo "To stop all services, run: ./stop_pulsestep.sh"
echo "=========================================="
