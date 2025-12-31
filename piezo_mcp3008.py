import busio
import digitalio
import board
import adafruit_mcp3xxx.mcp3008 as MCP
from adafruit_mcp3xxx.analog_in import AnalogIn
import time
import json
import os

# Configuration
POWER_FILE = '/var/www/html/api/live_power.json'
UPDATE_INTERVAL = 1.0  # Update JSON file every 1 second

# Create the SPI bus
spi = busio.SPI(clock=board.SCK, MISO=board.MISO, MOSI=board.MOSI)

# Create the chip select
cs = digitalio.DigitalInOut(board.CE0)

# Create the MCP3008 object
mcp = MCP.MCP3008(spi, cs)

# Create analog input on Channel 0 (where piezo is connected)
piezo_channel = AnalogIn(mcp, MCP.P0)

def update_power_file(voltage):
    """Write current voltage reading to JSON file"""
    # Calculate estimated current (simple estimation)
    current = voltage / 5.0 if voltage > 0 else 0
    
    data = {
        'success': True,
        'power_output': round(voltage, 2),  # Display voltage as "power" for widget
        'voltage': round(voltage, 2),
        'current': round(current, 3),
        'timestamp': time.strftime('%Y-%m-%d %H:%M:%S')
    }
    
    # Write atomically
    temp_file = POWER_FILE + '.tmp'
    with open(temp_file, 'w') as f:
        json.dump(data, f, indent=2)
    os.rename(temp_file, POWER_FILE)

# Initialize
update_power_file(0)

print("=" * 60)
print("PULSE STEP - MCP3008 Piezo Voltage Monitor Started")
print("=" * 60)
print(f"Reading from: MCP3008 Channel 0")
print(f"Piezo tiles: 16 tiles via bridge rectifier")
print(f"Output file: {POWER_FILE}")
print(f"Expected range: 0.2V - 0.6V when stepped on")
print("Press Ctrl+C to stop")
print("=" * 60)

last_update = time.time()

try:
    while True:
        current_time = time.time()
        
        # Read voltage from piezo tiles
        voltage = piezo_channel.voltage
        
        # Update file every second
        if current_time - last_update >= UPDATE_INTERVAL:
            update_power_file(voltage)
            
            timestamp = time.strftime('%Y-%m-%d %H:%M:%S')
            status = "⚡ GENERATING" if voltage > 0.1 else "⭕ IDLE"
            print(f"[{timestamp}] {status} | Voltage: {voltage:.3f}V | Raw: {piezo_channel.value}")
            
            last_update = current_time
        
        time.sleep(0.1)  # Sample every 100ms

except KeyboardInterrupt:
    print("\n" + "=" * 60)
    print("Shutting down gracefully...")
    print("=" * 60)
finally:
    print("Cleanup complete. Goodbye!")
