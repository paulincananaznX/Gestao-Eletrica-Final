# Gerenciamento de Administradores - Firebase

Este documento explica como promover um usuário a **Administrador** utilizando o Firebase.

## Método: Usando o Firestore Database

Como o aplicativo ainda não tem uma tela de "Super Admin", você fará isso direto no painel do Firebase. É rápido e seguro.

### Passo 1: Pegar o ID do Usuário (UID)
1. Acesse o [Firebase Console](https://console.firebase.google.com).
2. No menu lateral, clique em **Criação** > **Authentication**.
3. Na lista de usuários, encontre a pessoa que você quer promover.
4. Copie o código da coluna **UID** (é um código longo, ex: `7a8s9d7a89s...`).

### Passo 2: Criar o Registro no Banco de Dados
1. No menu lateral, vá em **Criação** > **Firestore Database**.
2. Se for a primeira vez, clique em **Criar banco de dados**, escolha o servidor (ex: `nam5` ou `sa-east1`) e use o **modo de teste** para começar.
3. Clique em **+ Iniciar coleção**.
4. **ID da coleção**: digite `users` (tudo minúsculo).
5. Clique em **Próxima**.

### Passo 3: Adicionar o Documento do Usuário
Agora vamos criar a "ficha" desse usuário para dizer que ele é admin.

1. **ID do documento**: Cole o **UID** que você copiou no Passo 1.
2. **Campo**: digite `role`.
3. **Tipo**: mantenha `string`.
4. **Valor**: digite `ADMIN` (tudo maiúsculo).
5. Clique em **Salvar**.

Pronto! Na próxima vez que esse usuário recarregar a página (F5) ou fizer login novamente, ele terá acesso total de administrador.
