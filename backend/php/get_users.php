<?php
header("Content-Type: application/json");
session_start();

// Bảo vệ endpoint: Chỉ admin mới có quyền truy cập
if (!isset($_SESSION['user_role']) || $_SESSION['user_role'] !== 'admin') {
    http_response_code(403); // Forbidden
    echo json_encode(["success" => false, "message" => "Truy cập bị từ chối."]);
    exit;
}

$users_file = 'users.json';

if (!file_exists($users_file)) {
    echo json_encode([]);
    exit;
}

$users = json_decode(file_get_contents($users_file), true);
$user_list = [];

foreach ($users as $user) {
    $user_list[] = [
        'firstName' => $user['firstName'],
        'lastName' => $user['lastName'],
        'email' => $user['email'],
        'role' => ($user['email'] === 'admin@gmail.com') ? 'admin' : 'customer'
    ];
}

echo json_encode($user_list);
?>