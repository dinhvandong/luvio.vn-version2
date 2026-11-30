#!/usr/bin/env bash
# ==============================================================================
# LUVIO CASHBACK - PRODUCTION DEPLOYMENT SCRIPT (PM2 + NGINX + UFW + CERTBOT SSL)
# ==============================================================================
# Triển khai trọn gói Luvio trên 1 máy chủ lớn từ file .env:
#   1. Kiểm tra Node.js >= 20, npm, PM2, Nginx, Certbot
#   2. Đọc toàn bộ PORT, Microservice Ports & DOMAIN / EXTRA_DOMAINS từ .env
#   3. Cài đặt dependencies, lint TypeScript & build Frontend (dist/)
#   4. Chạy PM2 1 tiến trình duy nhất (luvio-gateway tích hợp sẵn toàn bộ services) + logrotate
#   5. Mở port tường lửa (UFW / firewalld) theo cấu hình trong .env
#   6. Tạo cấu hình Nginx Reverse Proxy & symlink vào sites-enabled
#   7. Cấp & cấu hình tự gia hạn chứng chỉ SSL Certbot cho DOMAIN trong .env
#
# Cách sử dụng:
#   chmod +x deploy.sh
#   ./deploy.sh                         # Triển khai tất cả (Backend + Client + Admin + Merchant + Firewall + Nginx + SSL)
#   ./deploy.sh --all                   # Chạy lại tất cả (tương đương chạy không truyền cờ dịch vụ)
#   ./deploy.sh --backend               # Chỉ cài/lint/khởi động lại backend
#   ./deploy.sh --client                # Chỉ cài/build/khởi động lại frontend_client
#   ./deploy.sh --admin                 # Chỉ cài/build/khởi động lại frontend_admin
#   ./deploy.sh --merchant              # Chỉ cài/build/khởi động lại frontend_merchant
#   ./deploy.sh --mode=full             # Chạy tách thêm 11 Microservices độc lập
#   ./deploy.sh --skip-install          # Bỏ qua npm ci (deploy nhanh code mới)
#   ./deploy.sh --skip-build            # Bỏ qua vite build
#   ./deploy.sh --skip-nginx            # Bỏ qua cấu hình Nginx
#   ./deploy.sh --skip-ssl              # Bỏ qua Certbot SSL (chỉ chạy HTTP)
#   ./deploy.sh --skip-firewall         # Bỏ qua mở port firewall
#   ./deploy.sh --open-all-ports        # Mở cả port 11 microservices trong .env trên firewall
#   ./deploy.sh --ssl-staging           # Test cấp SSL bằng Let's Encrypt Staging
#   ./deploy.sh --with-systemd          # Cấu hình pm2 startup cùng OS
# ==============================================================================

set -Eeuo pipefail

# --- Màu sắc log ---
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

log_info()    { echo -e "${BLUE}[INFO]${NC}  $(date '+%Y-%m-%d %H:%M:%S') - $*"; }
log_success() { echo -e "${GREEN}[OK]${NC}    $(date '+%Y-%m-%d %H:%M:%S') - $*"; }
log_warn()    { echo -e "${YELLOW}[WARN]${NC}  $(date '+%Y-%m-%d %H:%M:%S') - $*"; }
log_error()   { echo -e "${RED}[ERR]${NC}   $(date '+%Y-%m-%d %H:%M:%S') - $*" >&2; }

trap 'log_error "Deploy thất bại tại dòng $LINENO (lệnh: $BASH_COMMAND)."' ERR

# --- Thư mục gốc dự án ---
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# --- Quyền root / sudo ---
SUDO=""
if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
  if command -v sudo >/dev/null 2>&1; then
    SUDO="sudo"
  else
    log_warn "Không chạy bằng root và không tìm thấy sudo. Các bước Nginx/Firewall/SSL có thể cần quyền root."
  fi
fi

# --- Tham số mặc định ---
DEPLOY_MODE="gateway"       # gateway (4 tiến trình: backend + 3 frontends) | full (+ 11 Microservices)
GATEWAY_INSTANCES=1         # Mặc định 1 để an toàn khi dùng ./data/db/*.json & in-memory state
TARGET_SELECTED=false
RUN_BACKEND=false
RUN_CLIENT=false
RUN_ADMIN=false
RUN_MERCHANT=false
SKIP_INSTALL=false
SKIP_BUILD=false
SKIP_NGINX=false
SKIP_SSL=false
SKIP_FIREWALL=false
OPEN_ALL_ENV_PORTS=false
SSL_STAGING=false
WITH_SYSTEMD=false
SETUP_LOGROTATE=true

show_help() {
  cat <<EOF
Luvio Cashback - Script Triển Khai PM2 + Firewall + Nginx + Certbot SSL

Tùy chọn dịch vụ (có thể kết hợp nhiều cờ; mặc định chạy tất cả):
  --all                   Deploy / khởi động lại tất cả (mặc định khi không truyền cờ dịch vụ)
  --backend               Chỉ deploy / khởi động lại backend
  --client                Chỉ deploy / khởi động lại frontend_client
  --admin                 Chỉ deploy / khởi động lại frontend_admin
  --merchant              Chỉ deploy / khởi động lại frontend_merchant

Tùy chọn khác:
  --mode=gateway|full     Chế độ chạy PM2 (mặc định: gateway)
                            - gateway: Chỉ chạy 1 tiến trình luvio-gateway (tích hợp sẵn toàn bộ services)
                            - full: Chạy tách API Gateway + 11 Microservices độc lập theo port trong .env
  --instances=<N>         Số process PM2 cho luvio-gateway (mặc định: 1).
                          Chỉ tăng > 1 khi đã dùng PostgreSQL, MongoDB & Redis ngoài.
  --skip-install          Bỏ qua bước npm ci / npm install
  --skip-build            Bỏ qua bước npm run lint & npm run build
  --skip-nginx            Bỏ qua tạo cấu hình Nginx và symlink
  --skip-ssl              Bỏ qua cấp chứng chỉ SSL Certbot
  --skip-firewall         Bỏ qua mở port trên UFW / firewalld
  --open-all-ports        Mở thêm các port microservice (4001-4011 trong .env) trên firewall
  --ssl-staging           Dùng Let's Encrypt Staging server để test không bị giới hạn rate limit
  --with-systemd          Đăng ký PM2 tự khởi động cùng hệ điều hành (pm2 startup)
  --no-logrotate          Không cài đặt module pm2-logrotate
  -h, --help              Hiển thị trợ giúp này
EOF
}

for arg in "$@"; do
  case "$arg" in
    --all)             TARGET_SELECTED=false; RUN_BACKEND=true; RUN_CLIENT=true; RUN_ADMIN=true; RUN_MERCHANT=true ;;
    --backend)         TARGET_SELECTED=true; RUN_BACKEND=true ;;
    --client)          TARGET_SELECTED=true; RUN_CLIENT=true ;;
    --admin)           TARGET_SELECTED=true; RUN_ADMIN=true ;;
    --merchant)        TARGET_SELECTED=true; RUN_MERCHANT=true ;;
    --mode=*)          DEPLOY_MODE="${arg#*=}" ;;
    --instances=*)     GATEWAY_INSTANCES="${arg#*=}" ;;
    --skip-install)    SKIP_INSTALL=true ;;
    --skip-build)      SKIP_BUILD=true ;;
    --skip-nginx)      SKIP_NGINX=true ;;
    --skip-ssl)        SKIP_SSL=true ;;
    --skip-firewall)   SKIP_FIREWALL=true ;;
    --open-all-ports)  OPEN_ALL_ENV_PORTS=true ;;
    --ssl-staging)     SSL_STAGING=true ;;
    --with-systemd)    WITH_SYSTEMD=true ;;
    --no-logrotate)    SETUP_LOGROTATE=false ;;
    -h|--help)         show_help; exit 0 ;;
    *)
      log_error "Tham số không hợp lệ: $arg"
      show_help
      exit 1
      ;;
  esac
done

if [[ "$TARGET_SELECTED" == "false" ]]; then
  RUN_BACKEND=true
  RUN_CLIENT=true
  RUN_ADMIN=true
  RUN_MERCHANT=true
else
  # Khi chạy lại riêng từng dịch vụ (--backend/--client/--admin/--merchant), bỏ qua Firewall/Nginx/SSL để chạy nhanh
  SKIP_FIREWALL=true
  SKIP_NGINX=true
fi

if [[ "$DEPLOY_MODE" != "full" && "$DEPLOY_MODE" != "gateway" ]]; then
  log_error "Giá trị --mode phải là 'full' hoặc 'gateway' (nhận được: $DEPLOY_MODE)"
  exit 1
fi

if ! [[ "$GATEWAY_INSTANCES" =~ ^[0-9]+$ ]] || [[ "$GATEWAY_INSTANCES" -lt 1 ]]; then
  log_error "Giá trị --instances phải là số nguyên >= 1"
  exit 1
fi

# ==============================================================================
# 1. KIỂM TRA .ENV & NẠP CẤU HÌNH PORT / DOMAIN
# ==============================================================================
mkdir -p logs data/db deploy/nginx

if [[ ! -f ".env" ]]; then
  if [[ -f ".env.example" ]]; then
    cp .env.example .env
    log_warn "Đã tạo .env từ .env.example. Hãy kiểm tra lại DOMAIN, SSL_EMAIL và mật khẩu DB trong .env!"
  else
    log_error "Không tìm thấy file .env hoặc .env.example."
    exit 1
  fi
fi

# Đọc biến môi trường từ .env
set -a
# shellcheck disable=SC1091
source .env
set +a

# Chuẩn hóa PORT và các cổng backend / frontend từ .env
APP_PORT="${FRONTEND_CLIENT_PORT:-${PORT:-3333}}"
BACKEND_PORT="${BACKEND_PORT:-3334}"
FRONTEND_ADMIN_PORT="${FRONTEND_ADMIN_PORT:-3335}"
FRONTEND_MERCHANT_PORT="${FRONTEND_MERCHANT_PORT:-3336}"
BACKEND_URL="${BACKEND_URL:-http://127.0.0.1:${BACKEND_PORT}}"
IDENTITY_PORT="${IDENTITY_SERVICE_PORT:-4001}"
USER_PORT="${USER_SERVICE_PORT:-4002}"
MERCHANT_PORT="${MERCHANT_SERVICE_PORT:-4003}"
TRANSACTION_PORT="${TRANSACTION_SERVICE_PORT:-4004}"
CASHBACK_PORT="${CASHBACK_ENGINE_PORT:-4005}"
WALLET_PORT="${WALLET_SERVICE_PORT:-4006}"
LEDGER_PORT="${LEDGER_SERVICE_PORT:-4007}"
WITHDRAWAL_PORT="${WITHDRAWAL_SERVICE_PORT:-4008}"
FRAUD_PORT="${FRAUD_SERVICE_PORT:-4009}"
SETTLEMENT_PORT="${SETTLEMENT_SERVICE_PORT:-4010}"
NOTIFICATION_PORT="${NOTIFICATION_SERVICE_PORT:-4011}"

# Chuẩn hóa DOMAIN cho 4 dịch vụ từ .env
clean_domain() {
  echo "$1" | sed -E 's|^https?://||; s|/.*$||; s|:[0-9]+$||; s|[[:space:]]||g'
}

RAW_DOMAIN="${FRONTEND_CLIENT_DOMAIN:-${DOMAIN:-}}"
if [[ -z "$RAW_DOMAIN" && -n "${APP_URL:-}" ]]; then
  RAW_DOMAIN="$(echo "$APP_URL" | sed -E 's|^https?://||; s|/.*$||; s|:[0-9]+$||')"
fi
DOMAIN_CLEAN="$(clean_domain "$RAW_DOMAIN")"
CLIENT_DOMAIN="$(clean_domain "${FRONTEND_CLIENT_DOMAIN:-${DOMAIN_CLEAN:-luvio.deepcode.vn}}")"
BACKEND_DOMAIN_CLEAN="$(clean_domain "${BACKEND_DOMAIN:-api.luvio.deepcode.vn}")"
ADMIN_DOMAIN_CLEAN="$(clean_domain "${FRONTEND_ADMIN_DOMAIN:-admin.luvio.deepcode.vn}")"
MERCHANT_DOMAIN_CLEAN="$(clean_domain "${FRONTEND_MERCHANT_DOMAIN:-merchant.luvio.deepcode.vn}")"

EXTRA_DOMAINS_RAW="${EXTRA_DOMAINS:-}"
NGINX_SITE_NAME="${NGINX_SITE_NAME:-luvio}"
SSL_EMAIL="${SSL_EMAIL:-admin@${DOMAIN_CLEAN:-luvio.deepcode.vn}}"
OPEN_APP_PORT="${OPEN_APP_PORT:-true}"
if [[ "$OPEN_ALL_ENV_PORTS" == "true" ]]; then
  OPEN_MICROSERVICE_PORTS="true"
else
  OPEN_MICROSERVICE_PORTS="${OPEN_MICROSERVICE_PORTS:-false}"
fi
OPEN_DB_PORTS="${OPEN_DB_PORTS:-false}"

# Sinh JWT_SECRET an toàn nếu còn giá trị mặc định
if [[ "${JWT_SECRET:-}" == "your_jwt_secret_minimum_32_characters_long" || -z "${JWT_SECRET:-}" ]]; then
  if command -v node >/dev/null 2>&1; then
    GENERATED_SECRET="$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")"
  else
    GENERATED_SECRET="$(openssl rand -hex 32)"
  fi
  if grep -q '^JWT_SECRET=' .env; then
    sed -i.bak "s|^JWT_SECRET=.*|JWT_SECRET=\"${GENERATED_SECRET}\"|" .env && rm -f .env.bak
  else
    echo "JWT_SECRET=\"${GENERATED_SECRET}\"" >> .env
  fi
  export JWT_SECRET="$GENERATED_SECRET"
  log_warn "JWT_SECRET đang ở giá trị mặc định -> Đã tự động sinh khóa bí mật mới vào .env."
fi

echo -e "${CYAN}"
echo "=============================================================================="
echo "   LUVIO CASHBACK PLATFORM - PRODUCTION DEPLOY (PM2 + NGINX + UFW + SSL)      "
echo "   Mode: $DEPLOY_MODE | Client: $APP_PORT | Admin: $FRONTEND_ADMIN_PORT | Merchant: $FRONTEND_MERCHANT_PORT | Backend: $BACKEND_PORT | Domain: ${DOMAIN_CLEAN:-N/A}"
echo "=============================================================================="
echo -e "${NC}"

# ==============================================================================
# 2. KIỂM TRA NODE.JS, NPM & PM2
# ==============================================================================
log_info "1/9 Kiểm tra Node.js, npm và PM2..."

if ! command -v node >/dev/null 2>&1; then
  log_error "Chưa cài đặt Node.js. Vui lòng cài Node.js >= 20 LTS trước khi chạy script."
  exit 1
fi

NODE_MAJOR="$(node -v | sed -E 's/^v([0-9]+).*/\1/')"
if [[ "$NODE_MAJOR" -lt 20 ]]; then
  log_error "Phiên bản Node.js hiện tại ($(node -v)) quá cũ. Yêu cầu Node.js >= 20."
  exit 1
fi
log_success "Node.js $(node -v) & npm $(npm -v) sẵn sàng."

if ! command -v pm2 >/dev/null 2>&1; then
  log_warn "Chưa tìm thấy PM2. Đang cài đặt pm2 global..."
  $SUDO npm install -g pm2
fi
log_success "PM2 $(pm2 -v) sẵn sàng."

# ==============================================================================
# 3. CÀI ĐẶT DEPENDENCIES (BACKEND & FRONTEND_CLIENT)
# ==============================================================================
install_pkg_deps() {
  local dir="$1"
  if [[ "$SKIP_INSTALL" == "false" || ! -d "${dir}/node_modules/tsx" ]]; then
    if [[ "$SKIP_INSTALL" == "true" ]]; then
      log_warn "Thiếu 'tsx' trong ${dir}/node_modules -> Đang cài lại dependencies (--include=dev)..."
    else
      log_info "2/9 Cài đặt npm dependencies cho ${dir}/ (--include=dev)..."
    fi
    if [[ -f "${dir}/package-lock.json" ]]; then
      npm --prefix "$dir" ci --include=dev --no-audit --no-fund
    else
      npm --prefix "$dir" install --include=dev --no-audit --no-fund
    fi
    log_success "Đã cài đặt xong dependencies cho ${dir}/."
  else
    log_info "2/9 Bỏ qua cài đặt dependencies cho ${dir}/ (--skip-install)."
  fi
}

[[ "$RUN_BACKEND" == "true" ]]  && install_pkg_deps "backend"
[[ "$RUN_CLIENT" == "true" ]]   && install_pkg_deps "frontend_client"
[[ "$RUN_ADMIN" == "true" ]]    && install_pkg_deps "frontend_admin"
[[ "$RUN_MERCHANT" == "true" ]] && install_pkg_deps "frontend_merchant"

# ==============================================================================
# 4. KIỂM TRA TYPESCRIPT & BUILD FRONTEND PRODUCTION
# ==============================================================================
if [[ "$SKIP_BUILD" == "false" ]]; then
  log_info "3/9 Kiểm tra TypeScript & Build Production các dịch vụ đã chọn..."
  [[ "$RUN_BACKEND" == "true" ]]  && npm --prefix backend run lint
  [[ "$RUN_CLIENT" == "true" ]]   && npm --prefix frontend_client run lint && npm --prefix frontend_client run build
  [[ "$RUN_ADMIN" == "true" ]]    && npm --prefix frontend_admin run lint && npm --prefix frontend_admin run build
  [[ "$RUN_MERCHANT" == "true" ]] && npm --prefix frontend_merchant run lint && npm --prefix frontend_merchant run build
  log_success "Kiểm tra TypeScript & Build hoàn tất không lỗi."
else
  log_info "3/9 Bỏ qua bước build frontend (--skip-build)."
fi

# ==============================================================================
# 5. SINH FILE CẤU HÌNH PM2 (ecosystem.config.cjs) CHO BACKEND & FRONTEND_CLIENT
# ==============================================================================
log_info "4/9 Khởi tạo ecosystem.config.cjs (đọc port từ .env)..."

cat > ecosystem.config.cjs <<EOF
/**
 * PM2 Ecosystem Configuration - Luvio Cashback Platform
 * Tự động sinh bởi deploy.sh từ cấu hình .env.
 * Chạy tách biệt backend/ và frontend_client/ trên các port riêng.
 */
const commonEnv = {
  NODE_ENV: 'production',
};

const backendApp = {
  name: 'luvio-backend',
  cwd: './backend',
  script: './server.ts',
  interpreter: 'node',
  node_args: '--import tsx --max-old-space-size=2048',
  instances: ${GATEWAY_INSTANCES},
  exec_mode: ${GATEWAY_INSTANCES} > 1 ? 'cluster' : 'fork',
  autorestart: true,
  watch: false,
  max_memory_restart: '2G',
  kill_timeout: 10000,
  listen_timeout: 15000,
  merge_logs: true,
  log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
  out_file: '../logs/luvio-backend.out.log',
  error_file: '../logs/luvio-backend.err.log',
  env: {
    ...commonEnv,
    PORT: ${BACKEND_PORT},
    BACKEND_PORT: ${BACKEND_PORT},
  },
};

const frontendClientApp = {
  name: 'luvio-frontend-client',
  cwd: './frontend_client',
  script: './server.ts',
  interpreter: 'node',
  node_args: '--import tsx --max-old-space-size=1024',
  instances: 1,
  exec_mode: 'fork',
  autorestart: true,
  watch: false,
  max_memory_restart: '1G',
  kill_timeout: 8000,
  listen_timeout: 15000,
  merge_logs: true,
  log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
  out_file: '../logs/luvio-frontend-client.out.log',
  error_file: '../logs/luvio-frontend-client.err.log',
  env: {
    ...commonEnv,
    PORT: ${APP_PORT},
    FRONTEND_CLIENT_PORT: ${APP_PORT},
    BACKEND_PORT: ${BACKEND_PORT},
    BACKEND_URL: '${BACKEND_URL}',
  },
};

const frontendAdminApp = {
  name: 'luvio-frontend-admin',
  cwd: './frontend_admin',
  script: './server.ts',
  interpreter: 'node',
  node_args: '--import tsx --max-old-space-size=512',
  instances: 1,
  exec_mode: 'fork',
  autorestart: true,
  watch: false,
  max_memory_restart: '512M',
  kill_timeout: 8000,
  listen_timeout: 15000,
  merge_logs: true,
  log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
  out_file: '../logs/luvio-frontend-admin.out.log',
  error_file: '../logs/luvio-frontend-admin.err.log',
  env: {
    ...commonEnv,
    PORT: ${FRONTEND_ADMIN_PORT},
    FRONTEND_ADMIN_PORT: ${FRONTEND_ADMIN_PORT},
    BACKEND_PORT: ${BACKEND_PORT},
    BACKEND_URL: '${BACKEND_URL}',
  },
};

const frontendMerchantApp = {
  name: 'luvio-frontend-merchant',
  cwd: './frontend_merchant',
  script: './server.ts',
  interpreter: 'node',
  node_args: '--import tsx --max-old-space-size=512',
  instances: 1,
  exec_mode: 'fork',
  autorestart: true,
  watch: false,
  max_memory_restart: '512M',
  kill_timeout: 8000,
  listen_timeout: 15000,
  merge_logs: true,
  log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
  out_file: '../logs/luvio-frontend-merchant.out.log',
  error_file: '../logs/luvio-frontend-merchant.err.log',
  env: {
    ...commonEnv,
    PORT: ${FRONTEND_MERCHANT_PORT},
    FRONTEND_MERCHANT_PORT: ${FRONTEND_MERCHANT_PORT},
    BACKEND_PORT: ${BACKEND_PORT},
    BACKEND_URL: '${BACKEND_URL}',
  },
};

const microservices = [
  { name: 'luvio-identity',        script: './src/microservices/identity/standalone.ts',        port: ${IDENTITY_PORT},     maxMem: '512M', heap: 512 },
  { name: 'luvio-user',            script: './src/microservices/user/standalone.ts',            port: ${USER_PORT},         maxMem: '512M', heap: 512 },
  { name: 'luvio-merchant',        script: './src/microservices/merchant/standalone.ts',        port: ${MERCHANT_PORT},     maxMem: '512M', heap: 512 },
  { name: 'luvio-transaction',     script: './src/microservices/transaction/standalone.ts',     port: ${TRANSACTION_PORT},  maxMem: '1G',   heap: 1024 },
  { name: 'luvio-cashback-engine', script: './src/microservices/cashback-engine/standalone.ts', port: ${CASHBACK_PORT},     maxMem: '1G',   heap: 1024 },
  { name: 'luvio-wallet',          script: './src/microservices/wallet/standalone.ts',          port: ${WALLET_PORT},       maxMem: '512M', heap: 512 },
  { name: 'luvio-ledger',          script: './src/microservices/ledger/standalone.ts',          port: ${LEDGER_PORT},       maxMem: '1G',   heap: 1024 },
  { name: 'luvio-withdrawal',      script: './src/microservices/withdrawal/standalone.ts',      port: ${WITHDRAWAL_PORT},   maxMem: '512M', heap: 512 },
  { name: 'luvio-fraud',           script: './src/microservices/fraud/standalone.ts',           port: ${FRAUD_PORT},        maxMem: '512M', heap: 512 },
  { name: 'luvio-settlement',      script: './src/microservices/settlement/standalone.ts',      port: ${SETTLEMENT_PORT},   maxMem: '512M', heap: 512 },
  { name: 'luvio-notification',    script: './src/microservices/notification/standalone.ts',    port: ${NOTIFICATION_PORT}, maxMem: '512M', heap: 512 },
].map((svc) => ({
  name: svc.name,
  cwd: './backend',
  script: svc.script,
  interpreter: 'node',
  node_args: \`--import tsx --max-old-space-size=\${svc.heap}\`,
  instances: 1,
  exec_mode: 'fork',
  autorestart: true,
  watch: false,
  max_memory_restart: svc.maxMem,
  kill_timeout: 8000,
  merge_logs: true,
  log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
  out_file: \`../logs/\${svc.name}.out.log\`,
  error_file: \`../logs/\${svc.name}.err.log\`,
  env: {
    ...commonEnv,
    PORT: svc.port,
  },
}));

module.exports = {
  apps: '${DEPLOY_MODE}' === 'full'
    ? [backendApp, frontendClientApp, frontendAdminApp, frontendMerchantApp, ...microservices]
    : [backendApp, frontendClientApp, frontendAdminApp, frontendMerchantApp],
};
EOF

log_success "Đã tạo file ecosystem.config.cjs."

# ==============================================================================
# 6. KHỞI CHẠY / RELOAD PM2 & LOGROTATE
# ==============================================================================
log_info "5/9 Khởi chạy / Reload tiến trình PM2..."

if [[ "$SETUP_LOGROTATE" == "true" ]]; then
  if ! pm2 list | grep -q "pm2-logrotate"; then
    pm2 install pm2-logrotate >/dev/null 2>&1 || log_warn "Không thể tự cài pm2-logrotate (bỏ qua)."
    pm2 set pm2-logrotate:max_size 50M >/dev/null 2>&1 || true
    pm2 set pm2-logrotate:retain 14 >/dev/null 2>&1 || true
    pm2 set pm2-logrotate:compress true >/dev/null 2>&1 || true
  fi
fi

SELECTED_DIRS=()
SELECTED_PM2_APPS=()
[[ "$RUN_BACKEND" == "true" ]]  && SELECTED_DIRS+=("backend")           && SELECTED_PM2_APPS+=("luvio-backend")
[[ "$RUN_CLIENT" == "true" ]]   && SELECTED_DIRS+=("frontend_client")   && SELECTED_PM2_APPS+=("luvio-frontend-client")
[[ "$RUN_ADMIN" == "true" ]]    && SELECTED_DIRS+=("frontend_admin")    && SELECTED_PM2_APPS+=("luvio-frontend-admin")
[[ "$RUN_MERCHANT" == "true" ]] && SELECTED_DIRS+=("frontend_merchant") && SELECTED_PM2_APPS+=("luvio-frontend-merchant")

for dir in "${SELECTED_DIRS[@]}"; do
  if ! (cd "$dir" && node --import tsx -e "process.exit(0)" >/dev/null 2>&1); then
    log_warn "Không thể load 'tsx' trong ${dir} -> Đang cài đặt lại dependencies (--include=dev)..."
    npm --prefix "$dir" install --include=dev --no-audit --no-fund
  fi
done

# Xóa process cũ để PM2 nạp sạch cwd, PORT và node_args mới từ ecosystem.config.cjs
pm2 delete luvio-gateway >/dev/null 2>&1 || true
if [[ "$TARGET_SELECTED" == "false" ]]; then
  pm2 delete ecosystem.config.cjs >/dev/null 2>&1 || true
  pm2 start ecosystem.config.cjs --update-env
else
  for app_name in "${SELECTED_PM2_APPS[@]}"; do
    pm2 delete "$app_name" >/dev/null 2>&1 || true
    pm2 start ecosystem.config.cjs --only "$app_name" --update-env
  done
fi
pm2 save

if [[ "$WITH_SYSTEMD" == "true" ]]; then
  log_info "Cấu hình PM2 tự khởi động cùng hệ điều hành..."
  pm2 startup || log_warn "Hãy chạy lệnh 'sudo env PATH=...' được PM2 in ra ở trên để hoàn tất startup."
fi

# ==============================================================================
# 7. KIỂM TRA SỨC KHỎE PM2 SERVICES
# ==============================================================================
log_info "6/9 Kiểm tra Health Check các dịch vụ PM2..."

wait_for_health() {
  local name="$1"
  local url="$2"
  local max_retries=25
  local i=1

  while [[ $i -le $max_retries ]]; do
    if curl -fsS --max-time 2 "$url" >/dev/null 2>&1; then
      log_success "$name ($url) -> ONLINE"
      return 0
    fi
    sleep 1
    ((i++))
  done

  log_error "$name ($url) không phản hồi sau ${max_retries}s!"
  pm2 status "$name" || true
  pm2 logs "$name" --lines 30 --nostream || true
  return 1
}

[[ "$RUN_BACKEND" == "true" ]]  && wait_for_health "luvio-backend"           "http://127.0.0.1:${BACKEND_PORT}/api/v1/gateway/health"
[[ "$RUN_CLIENT" == "true" ]]   && wait_for_health "luvio-frontend-client"   "http://127.0.0.1:${APP_PORT}/health"
[[ "$RUN_ADMIN" == "true" ]]    && wait_for_health "luvio-frontend-admin"    "http://127.0.0.1:${FRONTEND_ADMIN_PORT}/health"
[[ "$RUN_MERCHANT" == "true" ]] && wait_for_health "luvio-frontend-merchant" "http://127.0.0.1:${FRONTEND_MERCHANT_PORT}/health"

if [[ "$DEPLOY_MODE" == "full" ]]; then
  wait_for_health "luvio-identity"        "http://127.0.0.1:${IDENTITY_PORT}/health"
  wait_for_health "luvio-user"            "http://127.0.0.1:${USER_PORT}/health"
  wait_for_health "luvio-merchant"        "http://127.0.0.1:${MERCHANT_PORT}/health"
  wait_for_health "luvio-transaction"     "http://127.0.0.1:${TRANSACTION_PORT}/health"
  wait_for_health "luvio-cashback-engine" "http://127.0.0.1:${CASHBACK_PORT}/health"
  wait_for_health "luvio-wallet"          "http://127.0.0.1:${WALLET_PORT}/health"
  wait_for_health "luvio-ledger"          "http://127.0.0.1:${LEDGER_PORT}/health"
  wait_for_health "luvio-withdrawal"      "http://127.0.0.1:${WITHDRAWAL_PORT}/health"
  wait_for_health "luvio-fraud"           "http://127.0.0.1:${FRAUD_PORT}/health"
  wait_for_health "luvio-settlement"      "http://127.0.0.1:${SETTLEMENT_PORT}/health"
  wait_for_health "luvio-notification"    "http://127.0.0.1:${NOTIFICATION_PORT}/health"
fi

# ==============================================================================
# 8. MỞ PORT TƯỜNG LỬA (UFW / FIREWALLD) THEO BIẾN TRONG .ENV
# ==============================================================================
if [[ "$SKIP_FIREWALL" == "false" ]]; then
  log_info "7/9 Mở các cổng mạng trên tường lửa theo cấu hình .env..."

  open_ufw_port() {
    local p="$1"
    local comment="$2"
    if [[ -n "$p" ]]; then
      $SUDO ufw allow "${p}/tcp" comment "$comment" >/dev/null 2>&1 || true
    fi
  }

  open_firewalld_port() {
    local p="$1"
    if [[ -n "$p" ]]; then
      $SUDO firewall-cmd --permanent --add-port="${p}/tcp" >/dev/null 2>&1 || true
    fi
  }

  if command -v ufw >/dev/null 2>&1; then
    # Luôn giữ cổng SSH 22, HTTP 80, HTTPS 443 để không mất kết nối server
    open_ufw_port "22"  "SSH"
    open_ufw_port "80"  "Nginx HTTP & Certbot"
    open_ufw_port "443" "Nginx HTTPS"

    if [[ "$OPEN_APP_PORT" == "true" ]]; then
      open_ufw_port "$APP_PORT" "Luvio Frontend Client"
      open_ufw_port "$FRONTEND_ADMIN_PORT" "Luvio Frontend Admin"
      open_ufw_port "$FRONTEND_MERCHANT_PORT" "Luvio Frontend Merchant"
      open_ufw_port "$BACKEND_PORT" "Luvio Backend API"
      log_success "UFW: Đã mở port 22, 80, 443, CLIENT=${APP_PORT}, ADMIN=${FRONTEND_ADMIN_PORT}, MERCHANT=${FRONTEND_MERCHANT_PORT}, BACKEND=${BACKEND_PORT}."
    else
      log_success "UFW: Đã mở port 22, 80, 443 (PORT=${APP_PORT} giữ nội bộ sau Nginx)."
    fi

    if [[ "$OPEN_MICROSERVICE_PORTS" == "true" ]]; then
      for svc_port in "$IDENTITY_PORT" "$USER_PORT" "$MERCHANT_PORT" "$TRANSACTION_PORT" \
                      "$CASHBACK_PORT" "$WALLET_PORT" "$LEDGER_PORT" "$WITHDRAWAL_PORT" \
                      "$FRAUD_PORT" "$SETTLEMENT_PORT" "$NOTIFICATION_PORT"; do
        open_ufw_port "$svc_port" "Luvio Microservice"
      done
      log_success "UFW: Đã mở thêm 11 cổng Microservice trong .env (${IDENTITY_PORT}..${NOTIFICATION_PORT})."
    fi

    if [[ "$OPEN_DB_PORTS" == "true" ]]; then
      open_ufw_port "${POSTGRES_PORT:-5432}" "PostgreSQL"
      open_ufw_port "${MONGODB_PORT:-27017}" "MongoDB"
      open_ufw_port "${REDIS_PORT:-6379}" "Redis"
      open_ufw_port "${RABBITMQ_PORT:-5672}" "RabbitMQ"
      log_warn "UFW: Đã mở các cổng Database trong .env (chỉ nên bật khi test từ xa)."
    fi

    if ! $SUDO ufw status | grep -q "Status: active"; then
      $SUDO ufw --force enable >/dev/null 2>&1 || log_warn "Không thể tự kích hoạt ufw."
    else
      $SUDO ufw reload >/dev/null 2>&1 || true
    fi

  elif command -v firewall-cmd >/dev/null 2>&1; then
    open_firewalld_port "22"
    open_firewalld_port "80"
    open_firewalld_port "443"
    if [[ "$OPEN_APP_PORT" == "true" ]]; then
      open_firewalld_port "$APP_PORT"
      open_firewalld_port "$FRONTEND_ADMIN_PORT"
      open_firewalld_port "$FRONTEND_MERCHANT_PORT"
      open_firewalld_port "$BACKEND_PORT"
    fi
    if [[ "$OPEN_MICROSERVICE_PORTS" == "true" ]]; then
      for svc_port in "$IDENTITY_PORT" "$USER_PORT" "$MERCHANT_PORT" "$TRANSACTION_PORT" \
                      "$CASHBACK_PORT" "$WALLET_PORT" "$LEDGER_PORT" "$WITHDRAWAL_PORT" \
                      "$FRAUD_PORT" "$SETTLEMENT_PORT" "$NOTIFICATION_PORT"; do
        open_firewalld_port "$svc_port"
      done
    fi
    $SUDO firewall-cmd --reload >/dev/null 2>&1 || true
    log_success "Firewalld: Đã mở các port cần thiết theo .env."
  else
    log_warn "Không tìm thấy ufw hoặc firewall-cmd trên hệ thống. Bỏ qua bước mở firewall OS."
  fi
else
  log_info "7/9 Bỏ qua bước mở port firewall (--skip-firewall)."
fi

# ==============================================================================
# 9. TẠO CẤU HÌNH NGINX + LINK FILE + CÀI ĐẶT CERTBOT SSL CHO DOMAIN TRONG .ENV
# ==============================================================================
if [[ "$SKIP_NGINX" == "false" ]]; then
  log_info "8/9 Cấu hình Nginx Reverse Proxy & link file cấu hình..."

  # Cài đặt Nginx nếu chưa có
  if ! command -v nginx >/dev/null 2>&1; then
    log_warn "Chưa cài Nginx. Đang tự động cài đặt nginx..."
    if command -v apt-get >/dev/null 2>&1; then
      $SUDO apt-get update -y
      $SUDO apt-get install -y nginx
    elif command -v dnf >/dev/null 2>&1; then
      $SUDO dnf install -y nginx
    elif command -v yum >/dev/null 2>&1; then
      $SUDO yum install -y nginx
    else
      log_error "Không tìm thấy trình quản lý gói để cài Nginx tự động."
      exit 1
    fi
  fi

  $SUDO mkdir -p /var/www/certbot

  # Xây dựng danh sách extra domains cho frontend_client (nếu có)
  CLIENT_SERVER_NAMES="$CLIENT_DOMAIN"
  if [[ -n "$EXTRA_DOMAINS_RAW" ]]; then
    IFS=', ' read -r -a EXTRA_ARR <<< "$EXTRA_DOMAINS_RAW"
    for d in ${EXTRA_ARR[@]+"${EXTRA_ARR[@]}"}; do
      d_clean="$(clean_domain "$d")"
      if [[ -n "$d_clean" && "$d_clean" != "$CLIENT_DOMAIN" ]]; then
        CLIENT_SERVER_NAMES+=" $d_clean"
      fi
    done
  fi

  # Xác định thư mục Nginx (Debian/Ubuntu sites-available vs RHEL conf.d)
  if [[ -d "/etc/nginx/sites-available" && -d "/etc/nginx/sites-enabled" ]]; then
    NGINX_AVAIL_DIR="/etc/nginx/sites-available"
    NGINX_ENABLED_DIR="/etc/nginx/sites-enabled"
    USE_SITES_SYMLINK=true
    # Gỡ site cũ gộp chung, default, và các file domain dấu '_' / '-' cũ
    for old_conf in "/etc/nginx/sites-enabled/default" \
                    "/etc/nginx/sites-enabled/${NGINX_SITE_NAME}.conf" \
                    "/etc/nginx/sites-enabled/api_luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-enabled/admin_luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-enabled/merchant_luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-available/api_luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-available/admin_luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-available/merchant_luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-enabled/api-luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-enabled/admin-luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-enabled/merchant-luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-available/api-luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-available/admin-luvio.deepcode.vn.conf" \
                    "/etc/nginx/sites-available/merchant-luvio.deepcode.vn.conf"; do
      if [[ -L "$old_conf" || -f "$old_conf" ]]; then
        $SUDO rm -f "$old_conf"
      fi
    done
  else
    NGINX_AVAIL_DIR="/etc/nginx/conf.d"
    NGINX_ENABLED_DIR=""
    USE_SITES_SYMLINK=false
    for old_conf in "/etc/nginx/conf.d/${NGINX_SITE_NAME}.conf" \
                    "/etc/nginx/conf.d/api_luvio.deepcode.vn.conf" \
                    "/etc/nginx/conf.d/admin_luvio.deepcode.vn.conf" \
                    "/etc/nginx/conf.d/merchant_luvio.deepcode.vn.conf" \
                    "/etc/nginx/conf.d/api-luvio.deepcode.vn.conf" \
                    "/etc/nginx/conf.d/admin-luvio.deepcode.vn.conf" \
                    "/etc/nginx/conf.d/merchant-luvio.deepcode.vn.conf"; do
      if [[ -f "$old_conf" ]]; then
        $SUDO rm -f "$old_conf"
      fi
    done
  fi

  LOCAL_NGINX_BACKUP="./deploy/nginx"

  write_site_nginx_conf() {
    local primary_domain="$1"
    local server_names="$2"
    local app_port="$3"
    local with_api_proxy="$4"
    local use_ssl="$5"
    local safe_id="${primary_domain//[^a-zA-Z0-9_]/_}"
    local upstream_app="luvio_app_${safe_id}"
    local upstream_api="luvio_api_${safe_id}"
    local target_file="${NGINX_AVAIL_DIR}/${primary_domain}.conf"
    local link_file="${NGINX_ENABLED_DIR}/${primary_domain}.conf"
    local local_copy="${LOCAL_NGINX_BACKUP}/${primary_domain}.conf"

    $SUDO tee "$target_file" >/dev/null <<NGINX_HEADER
# Auto-generated by deploy.sh for ${primary_domain}
upstream ${upstream_app} {
    server 127.0.0.1:${app_port} max_fails=3 fail_timeout=10s;
    keepalive 64;
}
NGINX_HEADER

    if [[ "$with_api_proxy" == "true" ]]; then
      $SUDO tee -a "$target_file" >/dev/null <<NGINX_API_UPSTREAM

upstream ${upstream_api} {
    server 127.0.0.1:${BACKEND_PORT} max_fails=3 fail_timeout=10s;
    keepalive 64;
}
NGINX_API_UPSTREAM
    fi

    # Tạm gán UPSTREAM_BACKEND để append_vhost_block dùng đúng upstream của site này
    UPSTREAM_BACKEND="$upstream_api"
    append_vhost_block "$target_file" "$primary_domain" "$server_names" "$upstream_app" "$with_api_proxy" "$use_ssl"

    if [[ "$USE_SITES_SYMLINK" == "true" ]]; then
      $SUDO ln -sfn "$target_file" "$link_file"
    fi
    cp "$target_file" "$local_copy" 2>/dev/null || true
  }

  write_all_nginx_vhosts() {
    local use_ssl="$1"
    write_site_nginx_conf "$CLIENT_DOMAIN"         "$CLIENT_SERVER_NAMES"   "$APP_PORT"               "true"  "$use_ssl"
    write_site_nginx_conf "$BACKEND_DOMAIN_CLEAN"  "$BACKEND_DOMAIN_CLEAN"  "$BACKEND_PORT"           "false" "$use_ssl"
    write_site_nginx_conf "$ADMIN_DOMAIN_CLEAN"    "$ADMIN_DOMAIN_CLEAN"    "$FRONTEND_ADMIN_PORT"    "true"  "$use_ssl"
    write_site_nginx_conf "$MERCHANT_DOMAIN_CLEAN" "$MERCHANT_DOMAIN_CLEAN" "$FRONTEND_MERCHANT_PORT" "true"  "$use_ssl"
  }

  append_vhost_block() {
    local target_file="$1"
    local primary_domain="$2"
    local server_names="$3"
    local upstream_name="$4"
    local with_api_proxy="$5"
    local use_ssl="$6"
    local cert_dir="/etc/letsencrypt/live/${primary_domain}"

    if [[ "$use_ssl" == "true" ]] && $SUDO test -f "${cert_dir}/fullchain.pem"; then
      $SUDO tee -a "$target_file" >/dev/null <<NGINX_VHOST_SSL
server {
    listen 80;
    listen [::]:80;
    server_name ${server_names};

    location ^~ /.well-known/acme-challenge/ {
        root /var/www/certbot;
        default_type "text/plain";
        allow all;
    }

    location / {
        return 301 https://\$host\$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${server_names};

    ssl_certificate ${cert_dir}/fullchain.pem;
    ssl_certificate_key ${cert_dir}/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:50m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

    client_max_body_size 25M;

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;
NGINX_VHOST_SSL

      if [[ "$with_api_proxy" == "true" ]]; then
        $SUDO tee -a "$target_file" >/dev/null <<NGINX_API_LOC

    location /api/ {
        proxy_pass http://${UPSTREAM_BACKEND};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header traceparent \$http_traceparent;
        proxy_set_header x-request-id \$http_x_request_id;
        proxy_connect_timeout 10s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
NGINX_API_LOC
      fi

      $SUDO tee -a "$target_file" >/dev/null <<NGINX_MAIN_LOC

    location / {
        proxy_pass http://${upstream_name};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header traceparent \$http_traceparent;
        proxy_set_header x-request-id \$http_x_request_id;
        proxy_connect_timeout 10s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|webp|woff|woff2|ttf|eot)$ {
        proxy_pass http://${upstream_name};
        proxy_set_header Host \$host;
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }
}

NGINX_MAIN_LOC
    else
      $SUDO tee -a "$target_file" >/dev/null <<NGINX_VHOST_HTTP
server {
    listen 80;
    listen [::]:80;
    server_name ${server_names};

    client_max_body_size 25M;

    location ^~ /.well-known/acme-challenge/ {
        root /var/www/certbot;
        default_type "text/plain";
        allow all;
    }
NGINX_VHOST_HTTP

      if [[ "$with_api_proxy" == "true" ]]; then
        $SUDO tee -a "$target_file" >/dev/null <<NGINX_API_HTTP

    location /api/ {
        proxy_pass http://${UPSTREAM_BACKEND};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header traceparent \$http_traceparent;
        proxy_set_header x-request-id \$http_x_request_id;
        proxy_connect_timeout 10s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
NGINX_API_HTTP
      fi

      $SUDO tee -a "$target_file" >/dev/null <<NGINX_MAIN_HTTP

    location / {
        proxy_pass http://${upstream_name};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header traceparent \$http_traceparent;
        proxy_set_header x-request-id \$http_x_request_id;
        proxy_connect_timeout 10s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}

NGINX_MAIN_HTTP
    fi
  }

  # Phase 1: Ghi từng file HTTP & tạo symlink để đảm bảo Nginx luôn chạy được trước khi xin SSL
  write_all_nginx_vhosts "false"
  if [[ "$USE_SITES_SYMLINK" == "true" ]]; then
    log_success "Đã tạo 4 file Nginx trong ${NGINX_AVAIL_DIR}/ và symlink -> ${NGINX_ENABLED_DIR}/"
  else
    log_success "Đã tạo 4 file cấu hình Nginx tại ${NGINX_AVAIL_DIR}/"
  fi

  $SUDO nginx -t
  $SUDO systemctl enable nginx >/dev/null 2>&1 || true
  if $SUDO systemctl is-active --quiet nginx; then
    $SUDO systemctl reload nginx
  else
    $SUDO systemctl start nginx
  fi
  log_success "Nginx HTTP Reverse Proxy đã sẵn sàng cho 4 domain: ${CLIENT_DOMAIN}, ${BACKEND_DOMAIN_CLEAN}, ${ADMIN_DOMAIN_CLEAN}, ${MERCHANT_DOMAIN_CLEAN}"

  # ============================================================================
  # Phase 2: CẤU HÌNH CERTBOT SSL CHO TỪNG DOMAIN
  # ============================================================================
  if [[ "$SKIP_SSL" == "false" ]]; then
    log_info "9/9 Cấu hình chứng chỉ SSL Certbot cho các domain..."

    if ! command -v certbot >/dev/null 2>&1; then
      log_warn "Chưa cài Certbot. Đang cài đặt certbot & python3-certbot-nginx..."
      if command -v apt-get >/dev/null 2>&1; then
        $SUDO apt-get update -y
        $SUDO apt-get install -y certbot python3-certbot-nginx
      elif command -v dnf >/dev/null 2>&1; then
        $SUDO dnf install -y certbot python3-certbot-nginx
      elif command -v yum >/dev/null 2>&1; then
        $SUDO yum install -y certbot python3-certbot-nginx
      fi
    fi

    CERTBOT_EXTRA_FLAGS=()
    if [[ "$SSL_STAGING" == "true" ]]; then
      CERTBOT_EXTRA_FLAGS+=("--staging")
      log_warn "Đang chạy Certbot ở chế độ STAGING (--ssl-staging)."
    fi

    issue_ssl_for_domain() {
      local dom="$1"
      if [[ -z "$dom" || "$dom" == "localhost" || "$dom" == "127.0.0.1" || "$dom" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        log_warn "Domain '$dom' không hợp lệ để xin SSL Let's Encrypt -> Bỏ qua."
        return 0
      fi

      if [[ "$dom" == *_* ]]; then
        log_warn "Domain '$dom' chứa dấu gạch dưới '_' -> Let's Encrypt từ chối cấp SSL cho hostname có '_'. Hãy đổi sang dấu '-' (VD: ${dom//_/-}) trong DNS và .env!"
      fi

      log_info "Đang xin/gia hạn chứng chỉ SSL Certbot cho '${dom}'..."
      if $SUDO certbot certonly \
          --webroot -w /var/www/certbot \
          --cert-name "$dom" \
          -d "$dom" \
          --email "$SSL_EMAIL" \
          --agree-tos \
          --non-interactive \
          --keep-until-expiring \
          --deploy-hook "systemctl reload nginx" \
          ${CERTBOT_EXTRA_FLAGS[@]+"${CERTBOT_EXTRA_FLAGS[@]}"}; then
        log_success "Đã có chứng chỉ SSL cho '${dom}'."
      else
        log_warn "Certbot chưa cấp được SSL cho '${dom}' (kiểm tra DNS A record, port 80, hoặc lưu ý Let's Encrypt không hỗ trợ dấu gạch dưới '_' trong tên miền)."
      fi
    }

    issue_ssl_for_domain "$CLIENT_DOMAIN"
    issue_ssl_for_domain "$BACKEND_DOMAIN_CLEAN"
    issue_ssl_for_domain "$ADMIN_DOMAIN_CLEAN"
    issue_ssl_for_domain "$MERCHANT_DOMAIN_CLEAN"

    # Nâng cấp cấu hình Nginx sang HTTPS cho tất cả các domain đã có chứng chỉ SSL
    write_all_nginx_vhosts "true"
    $SUDO nginx -t
    $SUDO systemctl reload nginx
    log_success "Đã cập nhật Nginx HTTPS SSL cho các domain đã cấp chứng chỉ!"
  else
    log_info "9/9 Bỏ qua cấu hình Certbot SSL (--skip-ssl)."
  fi
else
  log_info "8/9 & 9/9 Bỏ qua Nginx và SSL (--skip-nginx)."
fi

echo ""
pm2 status

get_scheme() {
  local dom="$1"
  if [[ -n "$dom" ]] && $SUDO test -f "/etc/letsencrypt/live/${dom}/fullchain.pem"; then
    echo "https"
  else
    echo "http"
  fi
}

echo -e "${GREEN}"
echo "=============================================================================="
echo "   TRIỂN KHAI HOÀN TẤT (PM2 + FIREWALL + NGINX + CERTBOT SSL)!"
echo "   • Local Client      : http://127.0.0.1:${APP_PORT}"
echo "   • Local Admin       : http://127.0.0.1:${FRONTEND_ADMIN_PORT}"
echo "   • Local Merchant    : http://127.0.0.1:${FRONTEND_MERCHANT_PORT}"
echo "   • Local Backend API : http://127.0.0.1:${BACKEND_PORT}"
echo "   • Public Client     : $(get_scheme "$CLIENT_DOMAIN")://${CLIENT_DOMAIN}"
echo "   • Public Backend    : $(get_scheme "$BACKEND_DOMAIN_CLEAN")://${BACKEND_DOMAIN_CLEAN}"
echo "   • Public Admin      : $(get_scheme "$ADMIN_DOMAIN_CLEAN")://${ADMIN_DOMAIN_CLEAN}"
echo "   • Public Merchant   : $(get_scheme "$MERCHANT_DOMAIN_CLEAN")://${MERCHANT_DOMAIN_CLEAN}"
echo "   • Backend Health    : http://127.0.0.1:${BACKEND_PORT}/api/v1/gateway/health"
echo "   • Bản sao Nginx     : ${LOCAL_NGINX_BACKUP:-N/A}"
echo "   • Quản lý PM2       : pm2 logs | pm2 monit | pm2 status"
echo "   • Gia hạn SSL thử   : sudo certbot renew --dry-run"
echo "=============================================================================="
echo -e "${NC}"
