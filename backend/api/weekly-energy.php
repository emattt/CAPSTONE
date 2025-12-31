<?php
require_once 'config.php';

$db = Database::getInstance();

// Get last 7 days of energy data
$query = "SELECT 
            date,
            SUM(energy_harvested) as energy,
            COUNT(*) as sessions,
            AVG(accuracy) as efficiency
          FROM sessions 
          WHERE date >= date('now', '-7 days')
          GROUP BY date
          ORDER BY date ASC";

$result = $db->query($query);

$data = [];
while ($row = $result->fetchArray(SQLITE3_ASSOC)) {
    $dateObj = new DateTime($row['date']);
    $data[] = [
        'dayName' => $dateObj->format('D'),
        'dateStr' => $dateObj->format('M j'),
        'energy' => round($row['energy'], 1),
        'sessions' => (int)$row['sessions'],
        'efficiency' => round($row['efficiency'], 1)
    ];
}

echo json_encode(['success' => true, 'data' => $data]);
?>