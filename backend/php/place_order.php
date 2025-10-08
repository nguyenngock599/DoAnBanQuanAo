<?php
header("Content-Type: application/json");
session_start();

// Chỉ người dùng đã đăng nhập mới được đặt hàng
if (!isset($_SESSION['user_id'])) {
    http_response_code(403); // Forbidden
    echo json_encode(["success" => false, "message" => "Vui lòng đăng nhập để đặt hàng."]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

// --- VALIDATION ---
if (!isset($data['customer'], $data['items'], $data['totalAmount']) || empty($data['items'])) {
    http_response_code(400); // Bad Request
    echo json_encode(["success" => false, "message" => "Dữ liệu đơn hàng không hợp lệ."]);
    exit;
}

$orders_file = 'orders.json';

// Tạo đơn hàng mới
$new_order = [
    "id" => uniqid('order_'),
    "timestamp" => date('c'), // ISO 8601 format
    "customer" => $data['customer'],
    "items" => $data['items'],
    "totalAmount" => $data['totalAmount'],
    "userId" => $_SESSION['user_id'] // Lưu lại ID người dùng đặt hàng
];

// Đọc file orders.json hiện có
$orders = file_exists($orders_file) ? json_decode(file_get_contents($orders_file), true) : [];

// Thêm đơn hàng mới vào đầu mảng
array_unshift($orders, $new_order);

// Sử dụng file lock để tránh ghi đè dữ liệu khi có nhiều người đặt hàng cùng lúc
$file_handle = fopen($orders_file, 'w');
if (flock($file_handle, LOCK_EX)) {
    fwrite($file_handle, json_encode($orders, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    flock($file_handle, LOCK_UN);
} else {
    http_response_code(500); // Internal Server Error
    echo json_encode(["success" => false, "message" => "Không thể xử lý đơn hàng lúc này. Vui lòng thử lại."]);
    exit;
}
fclose($file_handle);

echo json_encode(["success" => true, "message" => "Đặt hàng thành công! Cảm ơn bạn đã mua sắm.", "orderId" => $new_order['id']]);
?>