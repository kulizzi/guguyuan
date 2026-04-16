# 咕咕院LOL擂台赛管理系统 - 腾讯云部署脚本 (PowerShell版)

$ServerIP = "42.193.21.2"
$ServerUser = "ubuntu"
$ServerPass = "A7ep!Y;)^(3/"
$ProjectDir = "/var/www/guguyuan-arena"

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "咕咕院LOL擂台赛管理系统 部署脚本" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# 检查本地依赖
Write-Host "[INFO] 检查本地依赖..." -ForegroundColor Green
if (-not (Test-Path "node_modules")) {
    Write-Host "[WARN] 本地没有安装依赖，请先运行: npm install" -ForegroundColor Yellow
    Write-Host "[WARN] 安装完成后重新运行此脚本" -ForegroundColor Yellow
    exit 1
}

# 创建部署包
Write-Host "[INFO] 创建部署包..." -ForegroundColor Green
$excludeDirs = @("node_modules", ".git", "dist", ".DS_Store")
$excludePattern = ($excludeDirs | ForEach-Object { "-exclude '$_'" }) -join " "
Invoke-Expression "tar $excludePattern -czf deploy.tar.gz ."
if (-not (Test-Path "deploy.tar.gz")) {
    Write-Host "[ERROR] 创建部署包失败" -ForegroundColor Red
    exit 1
}

# 上传到服务器
Write-Host "[INFO] 上传到服务器..." -ForegroundColor Green

# 使用Windows凭据
$Password = ConvertTo-SecureString $ServerPass -AsPlainText -Force
$Credential = New-Object System.Management.Automation.PSCredential ($ServerUser, $Password)

# 检查是否安装了pscp (PuTTY)
$pscpPath = "pscp"
$plinkPath = "plink"

$havePscp = Get-Command pscp -ErrorAction SilentlyContinue
$havePlink = Get-Command plink -ErrorAction SilentlyContinue

if (-not $havePscp -or -not $havePlink) {
    Write-Host "[INFO] 需要安装PuTTY来上传文件..." -ForegroundColor Yellow
    Write-Host "[INFO] 请下载PuTTY: https://www.chiark.greenend.org.uk/~sgtatham/putty/latest.html" -ForegroundColor Yellow
    Write-Host "[INFO] 或者在PowerShell中运行: winget install PuTTY" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "[INFO] 安装PuTTY后，将PuTTY目录添加到系统PATH，然后重新运行此脚本" -ForegroundColor Yellow
    Write-Host "[INFO] 或者手动执行以下命令:" -ForegroundColor Yellow
    Write-Host "    pscp -pw '$ServerPass' deploy.tar.gz ${ServerUser}@${ServerIP}:/tmp/" -ForegroundColor Cyan
    exit 1
}

# 上传文件
& pscp -pw $ServerPass deploy.tar.gz "${ServerUser}@${ServerIP}:/tmp/"
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] 上传失败" -ForegroundColor Red
    exit 1
}

# 在服务器上执行部署
Write-Host "[INFO] 在服务器上部署..." -ForegroundColor Green

$deployScript = @'
set -e

echo "[INFO] 开始部署..."

PROJECT_DIR="/var/www/guguyuan-arena"

# 更新系统
echo "[INFO] 更新系统..."
sudo apt update && sudo apt upgrade -y

# 安装Node.js
echo "[INFO] 安装Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 创建目录
sudo mkdir -p $PROJECT_DIR
sudo chown -R ubuntu:ubuntu $PROJECT_DIR

# 解压
cd $PROJECT_DIR
tar -xzf /tmp/deploy.tar.gz

# 安装依赖
echo "[INFO] 安装依赖..."
npm install

# 构建前端
echo "[INFO] 构建前端..."
npm run build

# 安装PM2
echo "[INFO] 安装PM2..."
sudo npm install -g pm2

# 重启服务
echo "[INFO] 重启服务..."
pm2 delete all 2>/dev/null || true
pm2 start server/index.js --name "guguyuan-api"
pm2 startup
pm2 save

# 配置Nginx
echo "[INFO] 配置Nginx..."
sudo tee /etc/nginx/sites-available/guguyuan-arena > /dev/null << 'NGINX'
server {
    listen 80;
    server_name _;

    location / {
        root /var/www/guguyuan-arena/dist;
        try_files `$uri `$uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade `$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host `$host;
        proxy_cache_bypass `$http_upgrade;
    }

    location /socket.io {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade `$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host `$host;
        proxy_cache_bypass `$http_upgrade;
    }
}
NGINX

sudo ln -sf /etc/nginx/sites-available/guguyuan-arena /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 配置防火墙
echo "[INFO] 配置防火墙..."
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable

echo ""
echo "======================================"
echo "[SUCCESS] 部署完成!"
echo "======================================"
echo "请访问: http://42.193.21.2"
echo "管理后台: http://42.193.21.2/admin"
echo "管理员账号: admin / admin123"
echo "======================================"
'@

# 发送到远程服务器并执行
$scriptPath = "$env:TEMP\deploy_server.ps1"
$deployScript | Out-File -FilePath $scriptPath -Encoding UTF8

& plink -pw $ServerPass "${ServerUser}@${ServerIP}" "cat > /tmp/deploy.sh && chmod +x /tmp/deploy.sh && bash /tmp/deploy.sh" < $scriptPath

# 清理
Remove-Item deploy.tar.gz -ErrorAction SilentlyContinue
Remove-Item $scriptPath -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "[SUCCESS] 部署脚本执行完成!" -ForegroundColor Green
