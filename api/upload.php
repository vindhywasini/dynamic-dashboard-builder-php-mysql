<?php
// D:\xampp\htdocs\dashboard-builder-php\api\upload.php

header('Content-Type: application/json');

// Folder where images will be stored
$uploadDir = __DIR__ . '/../public/uploads/';

// Ensure upload folder exists
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0775, true);
}

if (!isset($_FILES['file'])) {
    echo json_encode(['ok' => false, 'error' => 'No file uploaded']);
    exit;
}

$file = $_FILES['file'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    echo json_encode([
        'ok'    => false,
        'error' => 'Upload error code: ' . $file['error']
    ]);
    exit;
}

// Basic extension check
$allowedExt = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

if (!in_array($ext, $allowedExt)) {
    echo json_encode(['ok' => false, 'error' => 'Invalid image type']);
    exit;
}

// Unique filename
$filename   = uniqid('img_', true) . '.' . $ext;
$targetPath = $uploadDir . $filename;

// Move uploaded file to uploads folder
if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    echo json_encode(['ok' => false, 'error' => 'Failed to save file']);
    exit;
}

// Path used by browser (relative to /public)
$relativePath = 'uploads/' . $filename;

echo json_encode([
    'ok'   => true,
    'path' => $relativePath
]);
