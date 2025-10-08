<?php
header("Content-Type: application/json");

// Bắt đầu session để có thể lưu thông tin đăng nhập
session_start();

$data = json_decode(file_get_contents("php://input"), true);

// Kiểm tra dữ liệu đầu vào
if (!isset($data['email'], $data['password'])) {
    echo json_encode(["success" => false, "message" => "Vui lòng điền đầy đủ email và mật khẩu."]);
    exit;
}

$email = $data['email'];
$password = $data['password'];

$file = "users.json";
$users = file_exists($file) ? json_decode(file_get_contents($file), true) : [];

foreach ($users as $user) {
    // Tìm người dùng có email khớp và xác thực mật khẩu
    if ($user['email'] === $email && password_verify($password, $user['password'])) {
        // Đăng nhập thành công, lưu các thông tin cần thiết vào session
        $_SESSION['user_id'] = $user['email']; // Dùng email làm ID định danh
        $_SESSION['user_firstName'] = $user['firstName'];

        // Gán vai trò: nếu là email admin thì gán 'admin', ngược lại là 'customer'
        $isAdmin = ($user['email'] === 'admin@gmail.com');
        $_SESSION['user_role'] = $isAdmin ? 'admin' : 'customer';

        // Trả về thông báo thành công và đường dẫn chuyển hướng tương ứng
        echo json_encode(["success" => true, "message" => "Đăng nhập thành công!", "redirect" => $isAdmin ? "admin.html" : "index.html"]);
        exit;
    }
}

// Nếu không tìm thấy người dùng hoặc sai mật khẩu
echo json_encode(["success" => false, "message" => "Email hoặc mật khẩu không đúng"]);
?>
