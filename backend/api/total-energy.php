<?php
require_once 'config.php';

$db = Database::getInstance();

$query = "SELECT 
            total_energy,
            total_steps,
            total_devices,
            last_updated
          FROM system_stats 
          WHERE id = 1";

$result = $db->query($query);
$data = $result->fetchArray(SQLITE3_ASSOC);

if ($data) {
    echo json_encode([
        'success' => true,
        'total_energy' => round($data['total_energy'], 1),
        'total_steps' => (int)$data['total_steps'],
        'total_devices' => (int)$data['total_devices'],
        'last_updated' => $data['last_updated']
    ]);
} else {
    echo json_encode([
        'success' => false,
        'error' => 'No data available'
    ]);
}
?>