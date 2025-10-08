<?php
header("Content-Type: application/json");
session_start();

// Bảo vệ endpoint: Chỉ admin mới có quyền truy cập
if (!isset($_SESSION['user_role']) || $_SESSION['user_role'] !== 'admin') {
    // Trả về lỗi 403 Forbidden nếu không có quyền
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Truy cập bị từ chối."]);
    exit;
}

$orders_file = 'orders.json';

if (!file_exists($orders_file)) {
    echo json_encode([
        "summary" => ["totalRevenue" => 0, "totalOrders" => 0, "averageOrderValue" => 0],
        "chartData" => ["labels" => [], "values" => []],
        "orders" => []
    ]);
    exit;
}

$orders = json_decode(file_get_contents($orders_file), true);

if (empty($orders)) {
    echo json_encode([
        "summary" => ["totalRevenue" => 0, "totalOrders" => 0, "averageOrderValue" => 0],
        "chartData" => ["labels" => [], "values" => []],
        "orders" => []
    ]);
    exit;
}

// --- Tính toán các chỉ số tổng quan ---
$totalRevenue = array_sum(array_column($orders, 'totalAmount'));
$totalOrders = count($orders);
$averageOrderValue = $totalOrders > 0 ? $totalRevenue / $totalOrders : 0;

// --- Xử lý dữ liệu cho biểu đồ (doanh thu theo ngày) ---
$salesByDate = [];
foreach ($orders as $order) {
    // Lấy ngày từ timestamp (YYYY-MM-DD)
    $date = date('Y-m-d', strtotime($order['timestamp']));
    if (!isset($salesByDate[$date])) {
        $salesByDate[$date] = 0;
    }
    $salesByDate[$date] += $order['totalAmount'];
}

// Sắp xếp các ngày theo thứ tự tăng dần
ksort($salesByDate);

$chartLabels = array_keys($salesByDate);
$chartValues = array_values($salesByDate);

// Sắp xếp đơn hàng để hiển thị, mới nhất lên đầu
usort($orders, fn($a, $b) => strcmp($b['timestamp'], $a['timestamp']));

echo json_encode([
    "summary" => [
        "totalRevenue" => $totalRevenue,
        "totalOrders" => $totalOrders,
        "averageOrderValue" => $averageOrderValue
    ],
    "chartData" => [
        "labels" => $chartLabels,
        "values" => $chartValues
    ],
    "orders" => $orders
]);
?>