# Guia de Publicação (Deployment) e Conexão SQL

Este guia descreve como publicar sua aplicação gratuitamente e conectar o PHP ao banco de dados do Supabase.

## Parte 1: Publicação da Aplicação (Gratuito)

Recomendamos utilizar serviços separados para o Frontend (React) e o Backend (PHP) para aproveitar os melhores planos gratuitos.

### 1. Frontend (React) - via Vercel
A Vercel é a melhor plataforma para React/Vite.
1.  Crie uma conta na [Vercel](https://vercel.com).
2.  Instale a CLI da Vercel (opcional) ou conecte sua conta do GitHub.
    *   *Recomendado:* Suba seu código para o GitHub.
    *   No painel da Vercel, clique em **"Add New Project"** -> **Import** seu repositório.
3.  As configurações de build (Vite) serão detectadas automaticamente.
4.  Clique em **Deploy**.
5.  Sua aplicação estará online em `https://seu-projeto.vercel.app`.

### 2. Backend (PHP) - via Render
O Render oferece um "Web Service" gratuito que suporta Docker (que já configuramos).
1.  Crie uma conta no [Render](https://render.com).
2.  Suba a pasta `backend` para um repositório GitHub (pode ser o mesmo do projeto, ou um separado apenas com o conteúdo da pasta `backend` na raiz para facilitar).
    *   *Dica:* Se estiver no mesmo repositório, configure o "Root Directory" no Render para `backend/`.
3.  No Render, clique em **New +** -> **Web Service**.
4.  Conecte seu repositório.
5.  Selecione o plano **Free**.
6.  O Render detectará o `Dockerfile` que criamos.
7.  Clique em **Create Web Service**.
8.  O Render fornecerá uma URL (ex: `https://meu-backend.onrender.com`).

### 3. Conectando os Dois
Após publicar ambos:
1.  Vá no seu código React (`components/screens/Register.tsx` e `VerificationScreen.tsx`).
2.  Substitua `http://localhost:8000` pela URL do seu backend no Render (ex: `https://meu-backend.onrender.com`).
3.  Faça o *commit* e *push* da alteração no React. A Vercel atualizará automaticamente.

---

## Parte 2: Conexão PHP com Supabase SQL

Se você deseja fazer consultas complexas no banco (SELECT, INSERT diretos) via PHP, use o arquivo `backend/db_connect.php` que criamos.

### Como usar:
1.  Obtenha seus dados de conexão no Supabase:
    *   Vá em **Settings** (ícone de engrenagem) -> **Database**.
    *   Role até **Connection String** -> **PHP**.
    *   Copie o Host, Database, User e Port.
2.  Edite o arquivo `backend/db_connect.php` com esses dados.
    *   `$host`: O endereço do seu banco (ex: `db.fwxyz.supabase.co`).
    *   `$pass`: A senha do banco (criada quando você iniciou o projeto).
3.  Exemplo de uso em outro arquivo PHP:

```php
require 'db_connect.php';

// Exemplo: Buscar todos os usuários
$stmt = $pdo->query("SELECT * FROM auth.users");
$users = $stmt->fetchAll();

foreach ($users as $user) {
    echo $user['email'] . "<br>";
}
```

> [!WARNING]
> No plano gratuito do Render, o serviço "dorme" após inatividade. A primeira requisição pode demorar ~50 segundos. Para produção real, considere o plano pago ou serviços como Railway/Fly.io.
