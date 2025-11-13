<?php
include '../config.php';
$stmt = $pdo->query("SELECT layout_json FROM layouts WHERE id = 1");
$result = $stmt->fetch(PDO::FETCH_ASSOC);
if ($result) echo $result['layout_json'];
else echo json_encode([]);
?>