<?php
require_once 'config.php';

$db = Database::getInstance();

// Get latest power flow data
$query = "SELECT 
            grid_input,
            battery_storage,
            port_output,
            system_load,
            timestamp
          FROM power_flow 
          ORDER BY timestamp DESC 
          LIMIT 1";

$result = $db->query($query);
$data = $result->fetchArray(SQLITE3_ASSOC);

if ($data) {
    echo json_encode([
        'success' => true,
        'data' => [
            ['name' => 'Grid Input', 'value' => round($data['grid_input'], 1), 'color' => '#10b981'],
            ['name' => 'Battery Storage', 'value' => round($data['battery_storage'], 1), 'color' => '#3b82f6'],
            ['name' => 'Port Output', 'value' => round($data['port_output'], 1), 'color' => '#f59e0b'],
            ['name' => 'System Load', 'value' => round($data['system_load'], 1), 'color' => '#8b5cf6']
        ],
        'timestamp' => $data['timestamp']
    ]);
} else {
    // Return default values
    echo json_encode([
        'success' => true,
        'data' => [
            ['name' => 'Grid Input', 'value' => 45, 'color' => '#10b981'],
            ['name' => 'Battery Storage', 'value' => 30, 'color' => '#3b82f6'],
            ['name' => 'Port Output', 'value' => 20, 'color' => '#f59e0b'],
            ['name' => 'System Load', 'value' => 5, 'color' => '#8b5cf6']
        ],
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}
?>