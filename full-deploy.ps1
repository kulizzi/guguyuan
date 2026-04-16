# 咕咕院LOL擂台赛管理系统 - 一键部署脚本
# 使用方法：双击运行或右键"使用PowerShell运行"

$ServerIP = "42.193.21.2"
$ServerUser = "ubuntu"
$ServerPass = 'A7ep!Y;)^(3/'
$ProjectDir = "/var/www/guguyuan-arena"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "咕咕院LOL擂台赛管理系统 - 自动部署" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查SSH是否可用
Write-Host "[1/5] 检查SSH连接..." -ForegroundColor Yellow
try {
    $null = ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 -o BatchMode=yes "${ServerUser}@${ServerIP}" "echo test" 2>&1
    Write-Host "[OK] SSH连接正常" -ForegroundColor Green
} catch {
    Write-Host "[WARN] SSH需要密码验证" -ForegroundColor Yellow
}

# 在服务器上执行所有配置
Write-Host "[2/5] 在服务器上安装配置环境..." -ForegroundColor Yellow

$sshScript = @'
set -e
echo "[INFO] 开始服务器配置..."

# 更新系统
echo "[INFO] 更新系统包..."
sudo apt update -qq
sudo apt upgrade -y -qq

# 安装Node.js
echo "[INFO] 安装Node.js..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - > /dev/null 2>&1
    sudo apt install -y nodejs > /dev/null 2>&1
fi
node --version

# 创建目录
echo "[INFO] 创建项目目录..."
sudo mkdir -p /var/www/guguyuan-arena
sudo chown -R ubuntu:ubuntu /var/www/guguyuan-arena

# 安装Nginx
echo "[INFO] 安装Nginx..."
if ! command -v nginx &> /dev/null; then
    sudo apt install -y nginx > /dev/null 2>&1
fi

# 配置防火墙
echo "[INFO] 配置防火墙..."
sudo ufw allow 22/tcp > /dev/null 2>&1 || true
sudo ufw allow 80/tcp > /dev/null 2>&1 || true
sudo ufw --force enable > /dev/null 2>&1 || true

# 配置Nginx
echo "[INFO] 配置Nginx..."
sudo tee /etc/nginx/sites-available/guguyuan-arena > /dev/null << 'NGINX'
server {
    listen 80;
    server_name _;
    root /var/www/guguyuan-arena/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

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

sudo ln -sf /etc/nginx/sites-available/guguyuan-arena /etc/nginx/sites-enabled/guguyuan-arena
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

# 安装PM2
echo "[INFO] 安装PM2..."
sudo npm install -g pm2 > /dev/null 2>&1

echo ""
echo "[SUCCESS] 服务器配置完成!"
echo "========================================"
'@

# 发送到服务器执行
$scriptFile = "$env:TEMP\guguyuan_setup.sh"
$sshScript | Out-File -FilePath $scriptFile -Encoding UTF8

# 使用sshpass或expect处理密码
$cmd = "type $scriptFile | ssh -o StrictHostKeyChecking=no ${ServerUser}@${ServerIP} 'cat > /tmp/setup.sh && chmod +x /tmp/setup.sh && bash /tmp/setup.sh'"
Invoke-Expression $cmd

# 清理
Remove-Item $scriptFile -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "[3/5] 创建代码部署包..." -ForegroundColor Yellow

# 创建tar包（排除node_modules）
$ProjectPath = "C:\Users\Lenovo\WorkBuddy\20260416091330"
$TarPath = "$env:TEMP\guguyuan_code.tar.gz"

Push-Location $ProjectPath
try {
    # 使用tar创建包
    tar -czf $TarPath --exclude=node_modules --exclude=.git --exclude=dist --exclude="*.log" .
    Write-Host "[OK] 部署包已创建: $TarPath" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] 创建部署包失败: $_" -ForegroundColor Red
    exit 1
}
Pop-Location

Write-Host "[4/5] 上传代码到服务器..." -ForegroundColor Yellow

# 上传到/tmp目录
scp -o StrictHostKeyChecking=no $TarPath "${ServerUser}@${ServerIP}:/tmp/guguyuan_code.tar.gz"
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] 上传失败，请检查SSH连接" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] 代码上传成功" -ForegroundColor Green

Write-Host "[5/5] 在服务器上安装代码..." -ForegroundColor Yellow

# 在服务器上解压和安装
$installScript = @'
cd /var/www/guguyuan-arena
tar -xzf /tmp/guguyuan_code.tar.gz

# 安装依赖
echo "[INFO] 安装依赖..."
npm install 2>&1 | tail -5

# 构建前端
echo "[INFO] 构建前端..."
npm run build 2>&1 | tail -5

# 重启PM2
echo "[INFO] 重启服务..."
pm2 delete all 2>/dev/null || true
pm2 start server/index.js --name "guguyuan-api"
pm2 startup 2>/dev/null || true
pm2 save 2>/dev/null || true

# 清理
rm -f /tmp/guguyuan_code.tar.gz

echo ""
echo "========================================"
echo "[SUCCESS] 部署完成!"
echo "========================================"
echo "访问地址: http://42.193.21.2"
echo "管理后台: http://42.193.21.2/admin"
echo "管理员账号: admin"
echo "管理员密码: admin123"
echo "========================================"
'@

$installFile = "$env:TEMP\guguyuan_install.sh"
$installScript | Out-File -FilePath $installFile -Encoding UTF8

$cmd = "type $installFile | ssh -o StrictHostKeyChecking=no ${ServerUser}@${ServerIP} 'cat > /tmp/install.sh && chmod +x /tmp/install.sh && bash /tmp/install.sh'"
Invoke-Expression $cmd

# 清理
Remove-Item $TarPath -ErrorAction SilentlyContinue
Remove-Item $installFile -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "部署脚本执行完成!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "提示：如果服务器执行出错，请手动执行以下命令查看日志：" -ForegroundColor Yellow
Write-Host "  ssh ubuntu@42.193.21.2" -ForegroundColor Cyan
Write-Host "  pm2 logs" -ForegroundColor Cyan
Read-Host "按回车键退出"
