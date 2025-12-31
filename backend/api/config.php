<?php
// Database configuration for Raspberry Pi
define('DB_PATH', '/home/pi/pulsestep-backend/database/pulsestep.db');

class Database {
    private static $instance = null;
    private $db;
    
    private function __construct() {
        try {
            $this->db = new SQLite3(DB_PATH);
            $this->db->busyTimeout(5000);
            // Enable WAL mode for better concurrency
            $this->db->exec('PRAGMA journal_mode = WAL');
        } catch (Exception $e) {
            die(json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]));
        }
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new Database();
        }
        return self::$instance;
    }
    
    public function getConnection() {
        return $this->db;
    }
    
    public function query($sql) {
        return $this->db->query($sql);
    }
    
    public function prepare($sql) {
        return $this->db->prepare($sql);
    }
    
    public function exec($sql) {
        return $this->db->exec($sql);
    }
    
    public function lastInsertRowID() {
        return $this->db->lastInsertRowID();
    }
}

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
?>