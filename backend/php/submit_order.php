<?php
header("Content-Type: application/json");

$input = json_decode(file_get_contents("php://input"), true);

if (!isset($input['customer'], $input['items'], $input['totalAmount'])) {
    echo json_encode(["success" => false, "message" => "Dữ liệu đơn hàng không hợp lệ."]);
    exit;
}

$orders_file = 'orders.json';

// Đọc các đơn hàng hiện có
$orders = file_exists($orders_file) ? json_decode(file_get_contents($orders_file), true) : [];

// Tạo đơn hàng mới
$new_order = [
    "id" => uniqid(), // Tạo ID duy nhất cho đơn hàng
    "timestamp" => date("c"), // Lưu thời gian đặt hàng theo chuẩn ISO 8601
    "customer" => $input['customer'],
    "items" => $input['items'],
    "totalAmount" => $input['totalAmount']
];

// Thêm đơn hàng mới vào danh sách
$orders[] = $new_order;

// Lưu lại vào file
file_put_contents($orders_file, json_encode($orders, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

echo json_encode(["success" => true, "message" => "Đặt hàng thành công! Cảm ơn bạn đã mua sắm."]);
?>