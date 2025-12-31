#!/bin/bash

echo "=========================================="
echo "Stopping PULSESTEP System"
echo "=========================================="

# Stop all processes
echo "Stopping Port Status Monitor..."
sudo pkill -f hardware_monitor.py
echo "✓ Port Monitor stopped"

echo "Stopping Piezo Voltage Monitor..."
sudo pkill -f piezo_mcp3008.py
echo "✓ Piezo Monitor stopped"

echo "Stopping React Web Application..."
pkill -f "npm run dev"
pkill -f "vite"
echo "✓ React App stopped"

echo ""
echo "=========================================="
echo "PULSESTEP System Stopped Successfully!"
echo "=========================================="
