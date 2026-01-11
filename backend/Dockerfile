# Usa uma imagem oficial do PHP com Apache
FROM php:8.2-apache

# Habilita extensões necessárias (PostgreSQL para conexão com Supabase)
RUN apt-get update && apt-get install -y libpq-dev \
    && docker-php-ext-install pdo pdo_pgsql

# Ativa o módulo de rewrite do Apache (útil para roteamento)
RUN a2enmod rewrite

# Copia os arquivos do backend para a pasta pública do Apache
# Nota: Ajuste a origem se seus arquivos PHP não estiverem na raiz do contexto de build
COPY . /var/www/html/

# Configura permissões (opcional, mas boa prática)
RUN chown -R www-data:www-data /var/www/html

# A porta padrão do Render/Heroku é variável, o Apache se ajusta ou configuramos no start
# Expondo 80 para documentação
EXPOSE 80
