<?php
// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Path to the JSON file created by piezo_monitor.py
$powerFile = '/var/www/html/api/live_power.json';

// Check if file exists and read it
if (file_exists($powerFile)) {
    $jsonContent = file_get_contents($powerFile);
    $data = json_decode($jsonContent, true);
    
    if ($data && isset($data['success'])) {
        echo json_encode($data);
    } else {
        // Invalid JSON data
        echo json_encode([
            'success' => true,
            'power_output' => 0,
            'voltage' => 0,
            'current' => 0,
            'timestamp' => date('Y-m-d H:i:s')
        ]);
    }
} else {
    // File doesn't exist yet, return default values
    echo json_encode([
        'success' => true,
        'power_output' => 0,
        'voltage' => 0,
        'current' => 0,
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}
?>
