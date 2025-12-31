<?php
require_once '../config.php';

$db = Database::getInstance();
$STATUS_FILE = '/tmp/ports_status.json';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Read from hardware status file (REAL-TIME)
    if (file_exists($STATUS_FILE)) {
        $jsonData = file_get_contents($STATUS_FILE);
        $hardwareData = json_decode($jsonData, true);
        
        if ($hardwareData && isset($hardwareData['ports'])) {
            $ports = [];
            foreach ($hardwareData['ports'] as $hwPort) {
                $portId = $hwPort['id'];
                
                // Try to get accumulated energy from database
                try {
                    $stmt = $db->prepare("SELECT energy_output, time_spent FROM ports WHERE id = ?");
                    $stmt->bindValue(1, $portId, SQLITE3_INTEGER);
                    $result = $stmt->execute();
                    $dbData = $result->fetchArray(SQLITE3_ASSOC);
                } catch (Exception $e) {
                    $dbData = null;
                }
                
                $ports[] = [
                    'id' => $portId,
                    'status' => $hwPort['status'], // REAL-TIME from hardware
                    'voltage' => round($hwPort['voltage'], 1),
                    'current' => round($hwPort['current'], 1),
                    'energyOutput' => $dbData ? round($dbData['energy_output'], 2) : 0,
                    'timeSpent' => $dbData ? (int)$dbData['time_spent'] : 0,
                    'lastUpdated' => $hwPort['timestamp']
                ];
            }
            
            echo json_encode([
                'success' => true, 
                'ports' => $ports,
                'source' => 'hardware'
            ]);
            exit;
        }
    }
    
    // Fallback
    echo json_encode([
        'success' => true, 
        'ports' => [
            ['id' => 1, 'status' => 'Available', 'voltage' => 0.0, 'current' => 0.0, 'energyOutput' => 0, 'timeSpent' => 0, 'lastUpdated' => date('Y-m-d H:i:s')],
            ['id' => 2, 'status' => 'Available', 'voltage' => 0.0, 'current' => 0.0, 'energyOutput' => 0, 'timeSpent' => 0, 'lastUpdated' => date('Y-m-d H:i:s')],
            ['id' => 3, 'status' => 'Available', 'voltage' => 0.0, 'current' => 0.0, 'energyOutput' => 0, 'timeSpent' => 0, 'lastUpdated' => date('Y-m-d H:i:s')]
        ],
        'source' => 'fallback'
    ]);
    
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['port_id'])) {
        echo json_encode(['success' => false, 'error' => 'Missing port_id']);
        exit;
    }
    
    $portId = (int)$input['port_id'];
    
    try {
        $stmt = $db->prepare("INSERT INTO sessions 
                             (date, port_id, steps_counted, steps_predicted, energy_harvested, devices_charged, accuracy)
                             VALUES (date('now'), ?, 0, 0, 0, 1, 100)");
        $stmt->bindValue(1, $portId, SQLITE3_INTEGER);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Session logged']);
        } else {
            echo json_encode(['success' => false, 'error' => 'Logging failed']);
        }
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}
?>