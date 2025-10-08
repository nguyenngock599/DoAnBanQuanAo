<?php
// Thiết lập header để trả về dữ liệu dạng JSON
header("Content-Type: application/json");

// Lấy dữ liệu JSON được gửi từ client
$data = json_decode(file_get_contents("php://input"), true);

// --- VALIDATION ---
// Kiểm tra xem các trường cần thiết có được gửi lên không
if (!isset($data['firstName'], $data['lastName'], $data['email'], $data['password'])) {
    // Nếu thiếu, trả về lỗi và dừng script
    echo json_encode(["success" => false, "message" => "Vui lòng điền đầy đủ thông tin."]);
    exit;
}

// Lấy thông tin từ dữ liệu đã nhận
$firstName = trim($data['firstName']);
$lastName = trim($data['lastName']);
$email = trim($data['email']);
$password = $data['password'];

// Kiểm tra định dạng email hợp lệ
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["success" => false, "message" => "Địa chỉ email không hợp lệ."]);
    exit;
}

// --- XỬ LÝ LƯU TRỮ ---
$file_path = "users.json"; // Đường dẫn đến tệp lưu trữ người dùng

// Đọc nội dung tệp users.json. Nếu tệp không tồn tại, khởi tạo một mảng rỗng.
$users = file_exists($file_path) ? json_decode(file_get_contents($file_path), true) : [];

// Kiểm tra xem email đã tồn tại trong danh sách người dùng chưa
foreach ($users as $user) {
    if ($user['email'] === $email) {
        echo json_encode(["success" => false, "message" => "Email này đã được đăng ký."]);
        exit;
    }
}

// Mã hóa mật khẩu để bảo mật trước khi lưu
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

// Tạo một mảng chứa thông tin người dùng mới
$new_user = ["firstName" => $firstName, "lastName" => $lastName, "email" => $email, "password" => $hashed_password];

// Thêm người dùng mới vào mảng users
$users[] = $new_user;

// Ghi lại toàn bộ mảng users đã cập nhật vào tệp users.json
file_put_contents($file_path, json_encode($users, JSON_PRETTY_PRINT));

// Trả về thông báo thành công
echo json_encode(["success" => true, "message" => "Đăng ký thành công! Vui lòng đăng nhập."]);
?>