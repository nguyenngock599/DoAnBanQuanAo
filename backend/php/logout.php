<?php
session_start();

// Hủy tất cả các biến session
session_unset();

// Hủy session
session_destroy();

header('Content-Type: application/json');
echo json_encode(['success' => true, 'message' => 'Đã đăng xuất thành công.']);
?>