<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Carregar variáveis de ambiente (simulado para este exemplo, idealmente use um arquivo .env ou config)
// VOCÊ DEVE PREENCHER ISSO COM SUAS CHAVES DO SUPABASE
$supabaseUrl = 'SUA_SUPABASE_URL_AQUI'; 
$supabaseKey = 'SUA_SUPABASE_ANON_KEY_AQUI';

$input = json_decode(file_get_contents('php://input'), true);
$email = $input['email'] ?? '';

if (empty($email)) {
    http_response_code(400);
    echo json_encode(['error' => 'E-mail é obrigatório']);
    exit;
}

// Endpoint do Supabase para enviar OTP (Magic Link / OTP)
$url = $supabaseUrl . '/auth/v1/otp';

$data = [
    'email' => $email,
    'create_user' => true // Cria o usuário se não existir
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
$error = curl_error($ch);
curl_close($ch);

if ($httpCode >= 200 && $httpCode < 300) {
    echo json_encode(['message' => 'Código de verificação enviado com sucesso']);
} else {
    http_response_code($httpCode);
    // Tenta decodificar o erro do Supabase
    $jsonResponse = json_decode($response, true);
    $msg = $jsonResponse['msg'] ?? ($jsonResponse['error_description'] ?? 'Erro ao enviar código');
    echo json_encode(['error' => $msg, 'details' => $response]);
}
?>
