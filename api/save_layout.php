<?php
// D:\xampp\htdocs\dashboard-builder-php\api\save_layout.php

header('Content-Type: application/json');

include '../config.php';

// Read JSON from request body
$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    echo json_encode(['ok' => false, 'error' => 'Invalid JSON payload']);
    exit;
}

try {
    // Single default dashboard with id = 1
    $stmt = $pdo->prepare("REPLACE INTO layouts (id, layout_json) VALUES (1, :layout)");
    $stmt->execute([
        'layout' => json_encode($data)
    ]);

    echo json_encode(['ok' => true]);
} catch (PDOException $e) {
    echo json_encode([
        'ok'    => false,
        'error' => 'DB error: ' . $e->getMessage()
    ]);
}
