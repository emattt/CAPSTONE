<?php
require_once 'config.php';

$db = Database::getInstance();

// Get today's foot traffic data from ML predictions
$today = date('Y-m-d');

$query = "SELECT 
            hour,
            actual_count,
            predicted_count,
            accuracy
          FROM foot_traffic 
          WHERE date = ? 
          ORDER BY hour ASC";

$stmt = $db->prepare($query);
$stmt->bindValue(1, $today, SQLITE3_TEXT);
$result = $stmt->execute();

$data = [];
while ($row = $result->fetchArray(SQLITE3_ASSOC)) {
    $hour = str_pad($row['hour'], 2, '0', STR_PAD_LEFT) . ':00';
    $data[] = [
        'time' => $hour,
        'actual' => (int)$row['actual_count'],
        'predicted' => (int)$row['predicted_count'],
        'accuracy' => round($row['accuracy'], 1)
    ];
}

// If no data for today, return empty array (will be populated by ML script)
echo json_encode(['success' => true, 'data' => $data]);
?>