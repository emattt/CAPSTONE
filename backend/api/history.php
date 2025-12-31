<?php
require_once 'config.php';

$db = Database::getInstance();

// Get query parameters
$beginDate = isset($_GET['begin_date']) ? $_GET['begin_date'] : null;
$endDate = isset($_GET['end_date']) ? $_GET['end_date'] : null;
$page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
$perPage = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 10;

$offset = ($page - 1) * $perPage;

// Build query
$whereClauses = [];
$params = [];

if ($beginDate && $endDate) {
    $whereClauses[] = "date BETWEEN ? AND ?";
    $params[] = $beginDate;
    $params[] = $endDate;
}

$whereSQL = !empty($whereClauses) ? "WHERE " . implode(" AND ", $whereClauses) : "";

// Get total count
$countQuery = "SELECT COUNT(*) as total FROM sessions $whereSQL";
$stmt = $db->prepare($countQuery);
foreach ($params as $i => $value) {
    $stmt->bindValue($i + 1, $value, SQLITE3_TEXT);
}
$countResult = $stmt->execute();
$totalRecords = $countResult->fetchArray(SQLITE3_ASSOC)['total'];

// Get paginated data
$query = "SELECT 
            id,
            date,
            port_id,
            steps_counted,
            steps_predicted,
            energy_harvested,
            devices_charged,
            accuracy,
            created_at
          FROM sessions 
          $whereSQL
          ORDER BY date DESC, id DESC
          LIMIT ? OFFSET ?";

$stmt = $db->prepare($query);
foreach ($params as $i => $value) {
    $stmt->bindValue($i + 1, $value, SQLITE3_TEXT);
}
$stmt->bindValue(count($params) + 1, $perPage, SQLITE3_INTEGER);
$stmt->bindValue(count($params) + 2, $offset, SQLITE3_INTEGER);

$result = $stmt->execute();

$sessions = [];
while ($row = $result->fetchArray(SQLITE3_ASSOC)) {
    $dateObj = new DateTime($row['date']);
    $sessions[] = [
        'id' => (int)$row['id'],
        'date' => $dateObj->format('M j, Y'),
        'portId' => (int)$row['port_id'],
        'stepsCounted' => (int)$row['steps_counted'],
        'stepsPredicted' => (int)$row['steps_predicted'],
        'energyHarvested' => round($row['energy_harvested'], 2),
        'devicesCharged' => (int)$row['devices_charged'],
        'accuracy' => round($row['accuracy'], 1)
    ];
}

echo json_encode([
    'success' => true,
    'data' => $sessions,
    'pagination' => [
        'total' => $totalRecords,
        'page' => $page,
        'per_page' => $perPage,
        'total_pages' => ceil($totalRecords / $perPage)
    ]
]);
?>