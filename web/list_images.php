<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
$imagesDir = '/var/yolov8/uploads/';
$response = [];

// 检查目录是否存在
if (!is_dir($imagesDir)) {
    $response['success'] = false;
    $response['error'] = 'Image directory not found: ' . $imagesDir;
    echo json_encode($response);
    exit;
}

// 检查目录是否可读
if (!is_readable($imagesDir)) {
    $response['success'] = false;
    $response['error'] = 'Image directory not readable';
    echo json_encode($response);
    exit;
}

$images = [];
$files = glob($imagesDir . '*.{jpg,jpeg,png,gif}', GLOB_BRACE);

if ($files === false) {
    $response['success'] = false;
    $response['error'] = 'Failed to read files from directory';
    echo json_encode($response);
    exit;
}

if (count($files) === 0) {
    $response['success'] = true;
    $response['message'] = 'No images found';
    $response['images'] = [];
    echo json_encode($response);
    exit;
}

foreach ($files as $file) {
    $filename = basename($file);
    $timestamp = filemtime($file);
    
    $images[] = [
        'filename' => $filename,
        'timestamp' => date('Y-m-d H:i:s', $timestamp)
    ];
}

// 按时间戳降序排序（最新的在前）
usort($images, function($a, $b) {
    return strtotime($b['timestamp']) - strtotime($a['timestamp']);
});

$response['success'] = true;
$response['images'] = $images;
echo json_encode($response);
?> 