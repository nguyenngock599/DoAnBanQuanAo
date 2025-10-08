<?php
header("Content-Type: application/json");
session_start();

// Bảo vệ endpoint: Chỉ người dùng đã đăng nhập mới có quyền truy cập
if (!isset($_SESSION['user_id'])) {
    http_response_code(403); // Forbidden
    echo json_encode([]);
    exit;
}

$userId = $_SESSION['user_id'];
$orders_file = 'orders.json';

if (!file_exists($orders_file)) {
    echo json_encode([]); // Trả về mảng rỗng nếu chưa có đơn hàng
    exit;
}

$all_orders = json_decode(file_get_contents($orders_file), true);

// Lọc các đơn hàng của người dùng hiện tại
$user_orders = array_filter($all_orders, fn($order) => isset($order['userId']) && $order['userId'] === $userId);

// Sắp xếp đơn hàng mới nhất lên đầu
usort($user_orders, fn($a, $b) => strcmp($b['timestamp'], $a['timestamp']));

// array_values để reset lại key của mảng sau khi filter
echo json_encode(array_values($user_orders));
?>