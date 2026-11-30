#!/usr/bin/env bash

# Dừng kịch bản ngay lập tức nếu gặp lỗi
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${YELLOW}=========================================${NC}"
echo -e "${YELLOW}   Bắt đầu deploy Luvio Merchant (PM2)   ${NC}"
echo -e "${YELLOW}=========================================${NC}"

# 1. Trỏ vào thư mục chứa script
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
echo -e "${GREEN}==> Thư mục làm việc:${NC} $PROJECT_DIR"

# 2. Tự động tạo server.js nếu chưa có
if [ ! -f "server.js" ]; then
    echo -e "${YELLOW}==> server.js chưa tồn tại trên server, đang tự động tạo...${NC}"
    cat << 'EOF' > server.js
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DIST_DIR = path.join(__dirname, 'dist');

// Phục vụ các file tĩnh trong dist
app.use(express.static(DIST_DIR));

// Điều hướng SPA: trả về index.html cho mọi route
app.get('*', (req, res) => {
  res.sendFile(path.join(DIST_DIR, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Luvio Merchant running on http://0.0.0.0:${PORT}`);
});
EOF
    echo -e "${GREEN}==> Đã tạo server.js thành công!${NC}"
fi

# 3. Tự động tạo ecosystem.config.cjs nếu chưa có
if [ ! -f "ecosystem.config.cjs" ]; then
    echo -e "${YELLOW}==> ecosystem.config.cjs chưa tồn tại, đang tự động tạo...${NC}"
    cat << 'EOF' > ecosystem.config.cjs
const path = require('path');

module.exports = {
  apps: [
    {
      name: 'luvio-merchant',
      script: path.join(__dirname, 'server.js'),
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
EOF
    echo -e "${GREEN}==> Đã tạo ecosystem.config.cjs thành công!${NC}"
fi

# 4. Kiểm tra môi trường Node.js và npm
if ! command -v node &> /dev/null; then
    echo -e "${RED}[Lỗi] Node.js chưa được cài đặt trên hệ thống!${NC}"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo -e "${RED}[Lỗi] npm chưa được cài đặt trên hệ thống!${NC}"
    exit 1
fi

echo -e "${GREEN}==> Node version:${NC} $(node -v)"
echo -e "${GREEN}==> NPM version:${NC} $(npm -v)"

# 5. Kiểm tra và cài đặt PM2 nếu chưa có
if ! command -v pm2 &> /dev/null; then
    echo -e "${YELLOW}==> PM2 chưa cài đặt. Đang tiến hành cài đặt PM2...${NC}"
    sudo npm install -g pm2 || npm install -g pm2
fi
echo -e "${GREEN}==> PM2 version:${NC} $(pm2 -v)"

# 6. Cài đặt dependencies (bắt buộc devDependencies để build Vite)
echo -e "${YELLOW}==> Đang cài đặt npm packages...${NC}"
npm install --force

# 7. Build dự án (tạo thư mục dist)
echo -e "${YELLOW}==> Đang build bản production (Vite)...${NC}"
npm run build

# 8. Khởi chạy bằng PM2 (xóa tiến trình cũ nếu bị lỗi để nạp mới)
APP_NAME="luvio-merchant"
CONFIG_FILE="ecosystem.config.cjs"

echo -e "${YELLOW}==> Khởi động ứng dụng với PM2...${NC}"
if pm2 describe "$APP_NAME" > /dev/null 2>&1; then
    echo -e "${YELLOW}==> Dừng và xóa tiến trình cũ trong PM2...${NC}"
    pm2 delete "$APP_NAME" || true
fi

pm2 start "$CONFIG_FILE"

# 9. Lưu danh sách tiến trình PM2 để tự khởi động khi reboot server
pm2 save

echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}       DEPLOY THÀNH CÔNG!                 ${NC}"
echo -e "${GREEN}=========================================${NC}"
pm2 status
