<?php
// Configurações do Banco de Dados (Supabase)
// Você encontra essas informações no Supabase Dashboard -> Settings -> Database -> Connection Info
$host = 'db.sbase_project_ref.supabase.co'; // Substitua pelo seu HOST
$db = 'postgres';
$user = 'postgres';
$pass = 'SUA_SENHA_DO_BANCO'; // A senha que você criou ao iniciar o projeto
$port = "5432";

$dsn = "pgsql:host=$host;port=$port;dbname=$db;";
$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
    // echo "Conexão com o banco de dados realizada com sucesso!";
} catch (\PDOException $e) {
    // Em produção, evite mostrar o erro detalhado para o usuário
    throw new \PDOException($e->getMessage(), (int) $e->getCode());
}
?>