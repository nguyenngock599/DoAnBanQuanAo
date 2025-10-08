<?php
header("Content-Type: application/json");
session_start();

// Bảo vệ endpoint: Chỉ admin mới có quyền truy cập
if (!isset($_SESSION['user_role']) || $_SESSION['user_role'] !== 'admin') {
    http_response_code(403); // Forbidden
    echo json_encode(["success" => false, "message" => "Truy cập bị từ chối."]);
    exit;
}

$orders_file = 'orders.json';

// Lấy tham số trang và giới hạn từ query string, đặt giá trị mặc định
$page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 5; // Hiển thị 5 đơn hàng mỗi trang

if (!file_exists($orders_file) || filesize($orders_file) == 0) {
    echo json_encode([
        "orders" => [],
        "pagination" => ["currentPage" => 1, "totalPages" => 0, "totalOrders" => 0]
    ]);
    exit;
}

$orders = json_decode(file_get_contents($orders_file), true);

// Sắp xếp đơn hàng mới nhất lên đầu
usort($orders, fn($a, $b) => strcmp($b['timestamp'], $a['timestamp']));

// Tính toán thông tin phân trang
$totalOrders = count($orders);
$totalPages = ceil($totalOrders / $limit);
$offset = ($page - 1) * $limit;

// Lấy ra các đơn hàng cho trang hiện tại
$paginatedOrders = array_slice($orders, $offset, $limit);

echo json_encode([
    "orders" => $paginatedOrders,
    "pagination" => ["currentPage" => $page, "totalPages" => $totalPages, "totalOrders" => $totalOrders]
]);
?>