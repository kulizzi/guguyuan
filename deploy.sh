#!/bin/bash
# 咕咕院LOL擂台赛管理系统 - 腾讯云部署脚本

set -e

echo "======================================"
echo "咕咕院LOL擂台赛管理系统 部署脚本"
echo "======================================"

# 服务器信息
SERVER_IP="42.193.21.2"
SERVER_USER="ubuntu"
PROJECT_DIR="/var/www/guguyuan-arena"

# 颜色输出
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查本地是否有node_modules
log_info "检查本地依赖..."

if [ ! -d "node_modules" ]; then
    log_warn "本地没有安装依赖，需要在本地先执行: npm install"
    log_warn "然后重新运行此脚本"
    exit 1
fi

# 创建部署包（排除node_modules）
log_info "创建部署包..."
tar --exclude='node_modules' \
    --exclude='.git' \
    --exclude='dist' \
    -czf deploy.tar.gz .

# 上传到服务器
log_info "上传到服务器..."
scp deploy.tar.gz ${SERVER_USER}@${SERVER_IP}:/tmp/

# 在服务器上执行部署
log_info "在服务器上部署..."
ssh ${SERVER_USER}@${SERVER_IP} << 'ENDSSH'
    set -e

    PROJECT_DIR="/var/www/guguyuan-arena"
    COLOR_GREEN='\033[0;32m'
    COLOR_NC='\033[0m'

    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 开始部署..."

    # 创建目录
    sudo mkdir -p $PROJECT_DIR
    sudo chown -R ubuntu:ubuntu $PROJECT_DIR

    # 解压
    cd $PROJECT_DIR
    tar -xzf /tmp/deploy.tar.gz

    # 安装后端依赖
    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 安装后端依赖..."
    npm install

    # 构建前端
    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 构建前端..."
    npm run build

    # 安装PM2并启动
    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 安装PM2..."
    sudo npm install -g pm2

    # 重启服务
    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 重启服务..."
    pm2 delete all 2>/dev/null || true
    pm2 start server/index.js --name "guguyuan-api"
    pm2 startup
    pm2 save

    # 配置Nginx
    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 配置Nginx..."
    sudo tee /etc/nginx/sites-available/guguyuan-arena > /dev/null << 'NGINX'
server {
    listen 80;
    server_name _;

    # 前端静态文件
    location / {
        root /var/www/guguyuan-arena/dist;
        try_files $uri $uri/ /index.html;
    }

    # API代理
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Socket.IO
    location /socket.io {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINX

    sudo ln -sf /etc/nginx/sites-available/guguyuan-arena /etc/nginx/sites-enabled/
    sudo nginx -t && sudo systemctl reload nginx

    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 部署完成!"
    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 请访问: http://42.193.21.2"
    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 管理后台: http://42.193.21.2/admin"
    echo -e "${COLOR_GREEN}[INFO]${COLOR_NC} 管理员账号: admin / admin123"
ENDSSH

# 清理本地临时文件
rm -f deploy.tar.gz

log_info "部署脚本执行完成！"
