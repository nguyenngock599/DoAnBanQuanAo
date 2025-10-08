<?php
header("Content-Type: application/json");
session_start();

// Bảo vệ endpoint: Chỉ admin mới có quyền truy cập
if (!isset($_SESSION['user_role']) || $_SESSION['user_role'] !== 'admin') {
    http_response_code(403); // Forbidden
    echo json_encode(["success" => false, "message" => "Truy cập bị từ chối."]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['id'])) {
    http_response_code(400); // Bad Request
    echo json_encode(["success" => false, "message" => "Thiếu ID đơn hàng."]);
    exit;
}

$orderIdToDelete = $data['id'];
$orders_file = 'orders.json';

if (!file_exists($orders_file)) {
    echo json_encode(["success" => false, "message" => "Không tìm thấy file đơn hàng."]);
    exit;
}

$orders = json_decode(file_get_contents($orders_file), true);

// Lọc ra các đơn hàng không phải là đơn hàng cần xóa
$updatedOrders = array_filter($orders, fn($order) => $order['id'] !== $orderIdToDelete);

// Ghi lại file với dữ liệu đã được cập nhật
// array_values để reset lại key của mảng sau khi filter
file_put_contents($orders_file, json_encode(array_values($updatedOrders), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

echo json_encode(["success" => true, "message" => "Đã xóa đơn hàng thành công."]);
?>