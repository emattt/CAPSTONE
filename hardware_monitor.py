import RPi.GPIO as GPIO
import time
import json
import os

SENSE_PIN = 17  # GPIO pin where device detection happens
DEBOUNCE_MS = 200
REQUIRED_STABLE = 3
STATUS_FILE = '/var/www/html/api/ports_status.json'

GPIO.setmode(GPIO.BCM)
GPIO.setup(SENSE_PIN, GPIO.IN, pull_up_down=GPIO.PUD_DOWN)

def read_stable(pin, required=REQUIRED_STABLE, delay_ms=DEBOUNCE_MS):
    """Read GPIO pin with debouncing"""
    count = 0
    val = GPIO.input(pin)
    for _ in range(required):
        time.sleep(delay_ms / 1000.0)
        if GPIO.input(pin) == val:
            count += 1
        else:
            return None
    return val

def update_status_file(is_charging):
    """Write current port state to JSON file"""
    data = {
        'ports': [
            {
                'id': 1,
                'status': 'Charging' if is_charging else 'Available',
                'voltage': 5.0 if is_charging else 0.0,
                'current': 2.1 if is_charging else 0.0,
                'timestamp': time.strftime('%Y-%m-%d %H:%M:%S')
            },
            {
                'id': 2,
                'status': 'Available',
                'voltage': 0.0,
                'current': 0.0,
                'timestamp': time.strftime('%Y-%m-%d %H:%M:%S')
            },
            {
                'id': 3,
                'status': 'Available',
                'voltage': 0.0,
                'current': 0.0,
                'timestamp': time.strftime('%Y-%m-%d %H:%M:%S')
            }
        ],
        'last_update': time.strftime('%Y-%m-%d %H:%M:%S')
    }
    
    # Write atomically
    temp_file = STATUS_FILE + '.tmp'
    with open(temp_file, 'w') as f:
        json.dump(data, f, indent=2)
    os.rename(temp_file, STATUS_FILE)

# Initialize
last_state = None
update_status_file(False)

print("=" * 50)
print("PULSE STEP Hardware Monitor Started")
print("=" * 50)
print(f"Monitoring GPIO pin: {SENSE_PIN}")
print(f"Status file: {STATUS_FILE}")
print("Press Ctrl+C to stop")
print("=" * 50)

try:
    while True:
        s = read_stable(SENSE_PIN)
        if s is None:
            continue
            
        if s != last_state:
            last_state = s
            update_status_file(s == 1)
            
            timestamp = time.strftime('%Y-%m-%d %H:%M:%S')
            if s == 1:
                print(f"[{timestamp}] ⚡ Port 1: CHARGING DETECTED")
            else:
                print(f"[{timestamp}] ⭕ Port 1: CHARGING STOPPED")
        
        time.sleep(0.2)
        
except KeyboardInterrupt:
    print("\n" + "=" * 50)
    print("Shutting down gracefully...")
    print("=" * 50)
finally:
    GPIO.cleanup()
    print("GPIO cleanup complete. Goodbye!")
