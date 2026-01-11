<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// VOCÊ DEVE PREENCHER ISSO COM SUAS CHAVES DO SUPABASE
$supabaseUrl = 'SUA_SUPABASE_URL_AQUI';
$supabaseKey = 'SUA_SUPABASE_ANON_KEY_AQUI';

$input = json_decode(file_get_contents('php://input'), true);
$email = $input['email'] ?? '';
$token = $input['token'] ?? '';
$type = 'email'; // Tipo de verificação

if (empty($email) || empty($token)) {
    http_response_code(400);
    echo json_encode(['error' => 'E-mail e código são obrigatórios']);
    exit;
}

// Endpoint do Supabase para verificar OTP
$url = $supabaseUrl . '/auth/v1/verify';

$data = [
    'type' => $type,
    'email' => $email,
    'token' => $token
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'apikey: ' . $supabaseKey,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode >= 200 && $httpCode < 300) {
    $session = json_decode($response, true);
    // Aqui você pode adicionar lógica extra, como criar registro em tabela customizada se necessário
    echo json_encode(['message' => 'Verificado com sucesso', 'session' => $session]);
} else {
    http_response_code($httpCode);
    $jsonResponse = json_decode($response, true);
    $msg = $jsonResponse['msg'] ?? ($jsonResponse['error_description'] ?? 'Código inválido ou expirado');
    echo json_encode(['error' => $msg]);
}
?>