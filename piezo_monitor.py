import RPi.GPIO as GPIO
import time
import json
import os

# Configuration
PIEZO_PIN = 23  # GPIO pin for piezo tiles (16 tiles combined)
POWER_FILE = '/var/www/html/api/live_power.json'

# Voltage estimation variables
SAMPLE_INTERVAL = 0.001  # Sample every 1ms (much faster)
UPDATE_INTERVAL = 1.0  # Update JSON file every 1 second
high_count = 0
total_samples = 0
last_update_time = time.time()

GPIO.setmode(GPIO.BCM)
GPIO.setup(PIEZO_PIN, GPIO.IN, pull_up_down=GPIO.PUD_DOWN)

def update_power_file(voltage):
    """Write current voltage reading to JSON file"""
    data = {
        'success': True,
        'power_output': round(voltage, 2),
        'voltage': round(voltage, 2),
        'current': round(voltage / 5.0, 2) if voltage > 0 else 0,
        'timestamp': time.strftime('%Y-%m-%d %H:%M:%S')
    }
    
    temp_file = POWER_FILE + '.tmp'
    with open(temp_file, 'w') as f:
        json.dump(data, f, indent=2)
    os.rename(temp_file, POWER_FILE)

def estimate_voltage(high_percentage):
    """Estimate voltage based on HIGH signal percentage"""
    if high_percentage > 0:
        estimated_voltage = high_percentage * 1.0
        return round(min(estimated_voltage, 1.0), 2)
    return 0.0

# Initialize
update_power_file(0)

print("=" * 50)
print("PULSE STEP Piezo Tile Monitor Started")
print("=" * 50)
print(f"Monitoring GPIO pin: {PIEZO_PIN}")
print(f"Monitoring 16 piezo tiles (combined output)")
print(f"Power file: {POWER_FILE}")
print("Press Ctrl+C to stop")
print("=" * 50)

try:
    while True:
        current_time = time.time()
        
        if GPIO.input(PIEZO_PIN) == 1:
            high_count += 1
        total_samples += 1
        
        if current_time - last_update_time >= UPDATE_INTERVAL:
            high_percentage = high_count / total_samples if total_samples > 0 else 0
            voltage = estimate_voltage(high_percentage)
            update_power_file(voltage)
            
            timestamp = time.strftime('%Y-%m-%d %H:%M:%S')
            status = "⚡ GENERATING" if voltage > 0 else "⭕ IDLE"
            print(f"[{timestamp}] {status} | Voltage: {voltage:.2f}V | Activity: {high_percentage*100:.1f}%")
            
            high_count = 0
            total_samples = 0
            last_update_time = current_time
        
        time.sleep(SAMPLE_INTERVAL)

except KeyboardInterrupt:
    print("\n" + "=" * 50)
    print("Shutting down gracefully...")
    print("=" * 50)
finally:
    GPIO.cleanup()
    print("GPIO cleanup complete. Goodbye!")
