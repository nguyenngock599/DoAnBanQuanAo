<?php
session_start();
header("Content-Type: application/json");

// Kiểm tra xem session của người dùng có tồn tại không
if (isset($_SESSION['user_id'])) {
    echo json_encode([
        "loggedIn" => true,
        "firstName" => $_SESSION['user_firstName'],
        // Trả về vai trò của người dùng, mặc định là 'customer' nếu không có
        "role" => $_SESSION['user_role'] ?? 'customer'
    ]);
} else {
    // Nếu không có session, trả về trạng thái chưa đăng nhập
    echo json_encode(["loggedIn" => false]);
}
?>