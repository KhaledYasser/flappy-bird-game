#!/bin/bash
set -e

# Deploy Flappy Bird to EC2
echo "Building Flappy Bird..."
npm run build

echo "Creating deployment directory..."
sudo mkdir -p /var/www/flappy.pom100.com
sudo chown -R ubuntu:ubuntu /var/www/flappy.pom100.com

echo "Copying build files..."
sudo cp -r dist/* /var/www/flappy.pom100.com/

echo "Setting up nginx configuration..."
sudo tee /etc/nginx/sites-available/flappy.pom100.com > /dev/null <<'NGINX'
server {
    listen 80;
    server_name flappy.pom100.com;

    root /var/www/flappy.pom100.com;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
NGINX

echo "Enabling site..."
sudo ln -sf /etc/nginx/sites-available/flappy.pom100.com /etc/nginx/sites-enabled/

echo "Testing nginx configuration..."
sudo nginx -t

echo "Reloading nginx..."
sudo systemctl reload nginx

echo "Deployment complete! Visit https://flappy.pom100.com"
