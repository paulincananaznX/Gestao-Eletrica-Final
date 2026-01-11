# Gerenciamento de Administradores - Supabase

Este documento fornece as instruções para promover um usuário a **Administrador** no seu projeto Supabase.

## Método 1: Promoção via Painel (Dashboard)

1.  Acesse o painel do seu projeto no [Supabase Dashboard](https://supabase.com/dashboard).
2.  No menu lateral esquerdo, clique em **Table Editor** (ícone de tabela).
3.  Selecione a tabela `users` (ou `employees`, dependendo de onde você armazena os dados dos usuários. Geralmente, se você criou uma tabela pública para dados do usuário, é nela que o cargo deve ser alterado).
    *   *Nota: Se você estiver usando metadados do Supabase Auth (`raw_user_meta_data`), vá para o menu **Authentication** -> **Users** e edite o usuário lá.*
    *   *Assumindo que sua aplicação usa uma tabela `users` vinculada ao auth:*
4.  Encontre o usuário que deseja promover pelo `email`.
5.  Localize a coluna `role` (ou `cargo`).
6.  Clique duas vezes na célula correspondente ao usuário e altere o valor para `ADMIN` (ou `admin`, conforme o padrão do seu sistema).
7.  Clique em **Save** (ou fora da célula) para confirmar.

## Método 2: Via Comando SQL

Para promover um usuário específico utilizando SQL, execute o comando abaixo no **SQL Editor** do Supabase.

Substitua `'email_do_usuario@exemplo.com'` pelo e-mail real do funcionário.

```sql
UPDATE public.users
SET role = 'ADMIN'
WHERE email = 'email_do_usuario@exemplo.com';
```

> [!NOTE]
> Certifique-se de que o nome da tabela (`public.users`) e da coluna (`role`) correspondem exatamente à estrutura do seu banco de dados.
