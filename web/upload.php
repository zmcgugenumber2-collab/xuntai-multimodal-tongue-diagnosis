<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

$response = ['success' => false, 'message' => ''];

// 检查是否有文件上传
if (!isset($_FILES['image'])) {
    $response['message'] = '没有接收到图片文件';
    echo json_encode($response);
    exit;
}

$file = $_FILES['image'];
$targetDir = '/var/yolov8/uploads/';

// 检查上传错误
if ($file['error'] !== UPLOAD_ERR_OK) {
    $response['message'] = '文件上传失败：' . $file['error'];
    echo json_encode($response);
    exit;
}

// 检查文件类型
$allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
if (!in_array($file['type'], $allowedTypes)) {
    $response['message'] = '不支持的文件类型，请上传JPG、PNG或GIF格式的图片';
    echo json_encode($response);
    exit;
}

// 检查目标目录是否存在，如果不存在则尝试创建
if (!is_dir($targetDir)) {
    if (!mkdir($targetDir, 0755, true)) {
        $response['message'] = '无法创建上传目录';
        echo json_encode($response);
        exit;
    }
}

// 检查目录是否可写
if (!is_writable($targetDir)) {
    $response['message'] = '上传目录不可写';
    echo json_encode($response);
    exit;
}

// 生成唯一文件名
$timestamp = time();
$extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$newFilename = $timestamp . '.' . $extension;
$targetPath = $targetDir . $newFilename;

// 移动上传的文件
if (move_uploaded_file($file['tmp_name'], $targetPath)) {
    $response['success'] = true;
    $response['message'] = '文件上传成功';
    $response['filename'] = $newFilename;
    $response['imageUrl'] = 'http://39.101.69.34/yolov8/uploads/' . $newFilename;
} else {
    $response['message'] = '文件保存失败: ' . error_get_last()['message'];
}

echo json_encode($response);
?> 