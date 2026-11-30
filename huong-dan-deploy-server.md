# HƯỚNG DẪN TRIỂN KHAI HỆ THỐNG LUVIO CASHBACK TRÊN NHIỀU SERVER (MULTI-SERVER PRODUCTION DEPLOYMENT GUIDE)

**Phiên bản tài liệu:** 2.0 - Enterprise Multi-Node Architecture  
**Tác giả:** Principal Systems Architect & Senior Staff DevOps/SRE  
**Áp dụng cho:** Hệ thống Luvio Cashback & Affiliate Platform (Node.js/TypeScript, Polyglot Persistence, 12 Microservices, PostgreSQL ACID Sharded Ledger, MongoDB Document Store, Redis Cache, RabbitMQ Event Mesh)

---

## MỤC LỤC
1. [Tổng Quan Kiến Trúc & Yêu Cầu Hạ Tầng](#1-tổng-quan-kiến-trúc--yêu-cầu-hạ-tầng)
2. [Bảng Phân Phối Cổng Mạng (Network Port Matrix)](#2-bảng-phân-phối-cổng-mạng-network-port-matrix)
3. [Kịch Bản 1: Triển Khai Single Server (VPS / Dedicated All-in-One Docker Compose)](#3-kịch-bản-1-triển-khai-single-server-vps--dedicated-all-in-one)
4. [Kịch Bản 2: Triển Khai Phân Tán Trên Nhiều Server Riêng Biệt (Multi-Server Distributed Cluster)](#4-kịch-bản-2-triển-khai-phân-tán-trên-nhiều-server-riêng-biệt-multi-server-distributed-cluster)
5. [Kịch Bản 3: Triển Khai Cụm Kubernetes (EKS / GKE / K3s Production)](#5-kịch-bản-3-triển-khai-cụm-kubernetes-eks--gke--k3s-production)
6. [Kịch Bản 4: Triển Khai Hybrid Cloud Với Database Managed (AWS RDS / MongoDB Atlas / CloudAMQP)](#6-kịch-bản-4-triển-khai-hybrid-cloud-với-database-managed)
7. [Cấu Hình Nginx Reverse Proxy, SSL Let's Encrypt & WAF Tường Lửa](#7-cấu-hình-nginx-reverse-proxy-ssl-lets-encrypt--waf-tường-lửa)
8. [Bảo Mật Hạ Tầng, Phân Vùng Mạng Nội Bộ (VPC) & UFW Firewall](#8-bảo-mật-hạ-tầng-phân-vùng-mạng-nội-bộ-vpc--ufw-firewall)
9. [Chiến Lược Sao Lưu Tự Động & Khôi Phục Thảm Họa (Backup & Disaster Recovery)](#9-chiến-lược-sao-lưu-tự-động--khôi-phục-thảm-họa-backup--disaster-recovery)
10. [Quy Trình Triển Khai Không Gián Đoạn (Zero-Downtime Deployment & CI/CD Pipeline)](#10-quy-trình-triển-khai-không-gián-đoạn-zero-downtime-deployment--cicd-pipeline)
11. [Xử Lý Sự Cố Thường Gặp (Troubleshooting Runbook)](#11-xử-lý-sự-cố-thường-gặp-troubleshooting-runbook)

---

## 1. TỔNG QUAN KIẾN TRÚC & YÊU CẦU HẠ TẦNG

Luvio Cashback là hệ thống tài chính thương mại điện tử cấp độ công nghiệp với thiết kế **Event-Driven Microservices** gồm 12 dịch vụ vi mô độc lập và cơ chế **Polyglot Persistence**:
- **PostgreSQL 16:** Financial Source of Truth lưu trữ số dư ví, bút toán kép (`Ledger Service`), phân đoạn tài khoản cao tải (`16-Stripe Sharding`), và dedup bảng `inbox_events`.
- **MongoDB 7:** Business Domain Store lưu trữ danh mục sản phẩm, cửa hàng đối tác, đơn hàng, outbox events, và nhật ký gian lận.
- **Redis 7:** Bộ nhớ đệm tốc độ cao, danh sách đen thu hồi token JWT tức thì (`< 1ms Token Revocation`), Sliding Window Velocity Engine chống gian lận.
- **RabbitMQ 3:** Message Broker trung gian điều phối Outbox/Inbox events bất đồng bộ.
- **API Gateway (Port 3000):** Cổng giao tiếp đơn điểm công khai, xác thực JWT, W3C Distributed Tracing, và phân phối tải cho 11 microservices nội bộ.

```
                                [ CLIENT / BROWSER / MOBILE APP ]
                                                │
                                                ▼ (HTTPS / 443)
                                  [ CLOUDFLARE WAF / NGINX ]
                                                │
                                                ▼ (HTTP / 3000)
                              [ LUVIO API GATEWAY & APP SHELL ]
                                                │
        ┌───────────────────────────────────────┼───────────────────────────────────────┐
        ▼                                       ▼                                       ▼
 [ BUSINESS TIER ]                     [ FINANCIAL TIER ]                     [ CORE SERVICES ]
 • Identity (4001)                     • Cashback Engine (4005)               • Settlement (4010)
 • User & KYC (4002)                   • Wallet Service (4006)                • Notification (4011)
 • Merchant (4003)                     • Postgres Ledger (4007)               • Fraud Engine (4009)
 • Transaction (4004)                  • Withdrawal (4008)                    • Dead Letter Queue
        │                                       │                                       │
        └───────────────────────────────────────┼───────────────────────────────────────┘
                                                │
                                                ▼
                               [ DATA & INFRASTRUCTURE TIER ]
    • PostgreSQL 16 (5432)  • MongoDB 7 (27017)  • Redis 7 (6379)  • RabbitMQ (5672/15672)
```

### Yêu Cầu Phần Cứng Khuyến Nghị

| Quy mô triển khai | Số lượng Server | CPU tổng | RAM tổng | Lưu trữ SSD NVMe | Băng thông mạng | Mục đích sử dụng |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Giai đoạn 1: Staging / Pilot** | 1 Server | 4 - 8 Cores | 8GB - 16GB | 80GB NVMe | 100 Mbps | Thử nghiệm, UAT, tải nhẹ (< 5.000 DAU) |
| **Giai đoạn 2: Multi-Node Medium** | 3 Server | 12 - 16 Cores | 24GB - 32GB | 250GB NVMe | 500 Mbps | Bán chính thức (10.000 - 50.000 DAU) |
| **Giai đoạn 3: Enterprise High-Scale** | 4 - 6 Server | 24 - 32 Cores | 64GB - 128GB | 500GB+ NVMe RAID10 | 1 Gbps | Quy mô thương mại toàn quốc (> 200.000 DAU) |

---

## 2. BẢNG PHÂN PHỐI CỔNG MẠNG (NETWORK PORT MATRIX)

Bảo mật mạng là yêu cầu sống còn. Chỉ duy nhất **Port 80/443 (hoặc 3000 qua Reverse Proxy)** được mở ra ngoài Internet (Public IP). Tất cả các cổng Microservices và Database **chỉ được lắng nghe trên Mạng Riêng Nội Bộ (Private Network / VPC IP `10.0.0.x`)**:

| Dịch vụ | Cổng (Port) | Phạm vi lắng nghe | Giao thức | Mô tả chức năng |
| :--- | :---: | :---: | :---: | :--- |
| **API Gateway Ingress** | `3000` | Public / Reverse Proxy | HTTP/1.1 & HTTP/2 | Điểm truy cập Web UI và REST API |
| **Identity Service** | `4001` | Private Only (`10.0.0.x`) | HTTP REST | Xác thực JWT, cấp JTI, quản lý phiên |
| **User Service** | `4002` | Private Only (`10.0.0.x`) | HTTP REST | Thông tin người dùng, KYC, STK ngân hàng |
| **Merchant Service** | `4003` | Private Only (`10.0.0.x`) | HTTP REST | Cửa hàng, thương hiệu, hợp đồng chiết khấu |
| **Transaction Service** | `4004` | Private Only (`10.0.0.x`) | HTTP REST | Nhận click, đơn hàng đối tác, Outbox push |
| **Cashback Engine** | `4005` | Private Only (`10.0.0.x`) | HTTP REST | Chiến lược tính toán hoàn tiền đa cấp độ |
| **Wallet Service** | `4006` | Private Only (`10.0.0.x`) | HTTP REST | Số dư ví, đóng băng ví chống gian lận |
| **Ledger Service** | `4007` | Private Only (`10.0.0.x`) | HTTP REST | Sổ cái bút toán kép PostgreSQL (16-Stripe) |
| **Withdrawal Service** | `4008` | Private Only (`10.0.0.x`) | HTTP REST | Rút tiền VietQR / Napas, Saga điều phối |
| **Fraud Detection Service** | `4009` | Private Only (`10.0.0.x`) | HTTP REST | Đo tần suất trượt, phân tích đồ thị IP/thiết bị |
| **Settlement Service** | `4010` | Private Only (`10.0.0.x`) | HTTP REST | Đối soát 3 bên (Sàn - Merchant - Bank) |
| **Notification Service** | `4011` | Private Only (`10.0.0.x`) | HTTP REST | Bắn thông báo biến động số dư, email, OTP |
| **PostgreSQL 16** | `5432` | Private Only (`10.0.0.x`) | TCP / Postgres Wire | Financial Core Database |
| **MongoDB 7** | `27017` | Private Only (`10.0.0.x`) | TCP / MongoDB Wire | Business Domain Document Database |
| **Redis 7** | `6379` | Private Only (`10.0.0.x`) | TCP / RESP | Token Revocation Blacklist & Cache |
| **RabbitMQ Event Bus** | `5672` | Private Only (`10.0.0.x`) | AMQP 0-9-1 | Hàng đợi sự kiện Outbox/Inbox |
| **RabbitMQ Management**| `15672`| Private Only (VPN/Bastion)| HTTP | Bảng điều khiển quản trị RabbitMQ |

---

## 3. KỊCH BẢN 1: TRIỂN KHAI SINGLE SERVER (VPS / DEDICATED ALL-IN-ONE)

Dành cho môi trường Staging, kiểm thử UAT hoặc doanh nghiệp vừa triển khai ban đầu trên 1 máy chủ vật lý / VPS (Ubuntu 22.04 LTS hoặc 24.04 LTS).

### Bước 3.1: Chuẩn bị máy chủ & Cài đặt môi trường
Đăng nhập qua SSH và cập nhật hệ điều hành:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl wget git htop ufw jq build-essential

# Cài đặt Docker Engine & Docker Compose Plugin mới nhất
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
newgrp docker

# Kiểm tra phiên bản Docker & Compose
docker --version
docker compose version
```

### Bước 3.2: Clone mã nguồn & Cấu hình môi trường `.env`
```bash
cd /opt
sudo git clone <URL_GIT_REPOSITORY> luvio-cashback
sudo chown -R $USER:$USER /opt/luvio-cashback
cd /opt/luvio-cashback

# Tạo file .env từ file mẫu
cp .env.example .env
nano .env
```

Điền các thông số mật khẩu mạnh cho môi trường Production:
```dotenv
NODE_ENV=production
PORT=3000
APP_URL=https://luvio.deepcode.vn

# PostgreSQL Financial Core
POSTGRES_DB=luvio_financial_core
POSTGRES_USER=luvio_admin
POSTGRES_PASSWORD=LuvioSecPsql_Complex2026!#
DATABASE_URL=postgresql://luvio_admin:LuvioSecPsql_Complex2026!#@postgres:5432/luvio_financial_core

# MongoDB Business Store
MONGO_INITDB_DATABASE=luvio_business
MONGODB_URI=mongodb://mongodb:27017/luvio_business

# Redis Cache & Token Blacklist
REDIS_PASSWORD=LuvioSecRedis_Complex2026!#
REDIS_URL=redis://:LuvioSecRedis_Complex2026!#@redis:6379

# RabbitMQ Event Mesh
RABBITMQ_DEFAULT_USER=luvio_broker
RABBITMQ_DEFAULT_PASS=LuvioSecRabbit_Complex2026!#
RABBITMQ_URL=amqp://luvio_broker:LuvioSecRabbit_Complex2026!#@rabbitmq:5672

# Security JWT Secret (Tối thiểu 32 ký tự ngẫu nhiên)
JWT_SECRET=c8d76a5b4e3f210987654321fedcba0987654321abcdef0123456789abcdef01
```

### Bước 3.3: Khởi chạy toàn bộ hệ thống bằng Docker Compose
Dự án đã có sẵn cấu hình `docker-compose.yml` định nghĩa chuẩn xác 16 containers kèm giới hạn tài nguyên cứng (`limits.cpus`, `memory`) và xoay vòng log:
```bash
# Xây dựng và khởi chạy các containers ngầm
docker compose up -d --build

# Kiểm tra trạng thái sức khỏe của 16 containers
docker compose ps

# Kiểm tra log kiểm tra sức khỏe của API Gateway
docker compose logs -f api-gateway
```

### Bước 3.4: Kiểm tra kết quả phản hồi của API
```bash
# Kiểm tra Gateway Health & trạng thái 12 Microservices
curl -s http://localhost:3000/api/v1/gateway/health | jq .

# Kiểm tra số dư 16-Stripe PostgreSQL Sharding
curl -s http://localhost:3000/api/v1/gateway/sharding-metrics | jq .
```

---

## 4. KỊCH BẢN 2: TRIỂN KHAI PHÂN TÁN TRÊN NHIỀU SERVER RIÊNG BIỆT (MULTI-SERVER DISTRIBUTED CLUSTER)

Đây là **mô hình khuyến nghị tối ưu nhất cho môi trường sản xuất thực tế** của các sàn thương mại điện tử cấp độ Shopee / Amazon. Hệ thống được tách biệt vật lý thành **4 cụm server chuyên biệt** kết nối qua mạng nội bộ tốc độ cao (VPC / Private Network):

```
┌────────────────────────────────────────────────────────────────────────┐
│                   VPC PRIVATE NETWORK (10.0.0.0/24)                    │
│                                                                        │
│  [SERVER 1: INGRESS GATEWAY]         [SERVER 2: BUSINESS APPS]         │
│  IP: 10.0.0.10                       IP: 10.0.0.20                     │
│  • Nginx Reverse Proxy (SSL 443)     • Identity Service (4001)         │
│  • API Gateway & Web UI (3000)       • User & eKYC Service (4002)      │
│                                      • Merchant Service (4003)         │
│                                      • Transaction Service (4004)      │
│                                                                        │
│  [SERVER 3: FINANCIAL APPS]          [SERVER 4: DATA & STATE CLUSTER]  │
│  IP: 10.0.0.30                       IP: 10.0.0.40                     │
│  • Cashback Engine (4005)            • PostgreSQL 16 ACID (5432)       │
│  • Wallet Service (4006)             • MongoDB 7 Business (27017)      │
│  • Ledger Service - Sharded (4007)   • Redis 7 Cache & JTI (6379)      │
│  • Withdrawal Service (4008)         • RabbitMQ Event Bus (5672)       │
│  • Fraud Detection Service (4009)                                      │
│  • Settlement Service (4010)                                           │
│  • Notification Service (4011)                                         │
└────────────────────────────────────────────────────────────────────────┘
```

### 4.1. Cấu hình Server 4: Cụm Cơ Sở Dữ Liệu & Event Mesh (IP: 10.0.0.40)
Server này chịu tải I/O cao nhất, cần ổ đĩa SSD NVMe Enterprise và tối thiểu 16GB - 32GB RAM.

Tạo file `docker-compose.db.yml`:
```yaml
version: '3.9'

networks:
  luvio-internal:
    driver: bridge

volumes:
  postgres_prod_data:
  mongo_prod_data:
  redis_prod_data:
  rabbitmq_prod_data:

services:
  postgres:
    image: postgres:16-alpine
    container_name: luvio-postgres
    restart: always
    environment:
      POSTGRES_DB: luvio_financial_core
      POSTGRES_USER: luvio_admin
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    ports:
      # Chỉ bind vào IP Private nội bộ
      - "10.0.0.40:5432:5432"
    volumes:
      - postgres_prod_data:/var/lib/postgresql/data
    networks:
      - luvio-internal
    deploy:
      resources:
        limits:
          cpus: '4.0'
          memory: 8192M

  mongodb:
    image: mongo:7-jammy
    container_name: luvio-mongodb
    restart: always
    environment:
      MONGO_INITDB_DATABASE: luvio_business
    ports:
      - "10.0.0.40:27017:27017"
    volumes:
      - mongo_prod_data:/data/db
    networks:
      - luvio-internal
    deploy:
      resources:
        limits:
          cpus: '4.0'
          memory: 8192M

  redis:
    image: redis:7-alpine
    container_name: luvio-redis
    restart: always
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
    ports:
      - "10.0.0.40:6379:6379"
    volumes:
      - redis_prod_data:/data
    networks:
      - luvio-internal
    deploy:
      resources:
        limits:
          cpus: '2.0'
          memory: 2048M

  rabbitmq:
    image: rabbitmq:3-management-alpine
    container_name: luvio-rabbitmq
    restart: always
    environment:
      RABBITMQ_DEFAULT_USER: ${RABBITMQ_DEFAULT_USER}
      RABBITMQ_DEFAULT_PASS: ${RABBITMQ_DEFAULT_PASS}
    ports:
      - "10.0.0.40:5672:5672"
      - "10.0.0.40:15672:15672"
    volumes:
      - rabbitmq_prod_data:/var/lib/rabbitmq
    networks:
      - luvio-internal
    deploy:
      resources:
        limits:
          cpus: '2.0'
          memory: 2048M
```

Khởi chạy Server 4:
```bash
docker compose -f docker-compose.db.yml up -d
```

---

### 4.2. Cấu hình Server 3: Cụm Dịch Vụ Tài Chính & Đối Soát (IP: 10.0.0.30)
Chạy các dịch vụ tài chính nhạy cảm: `Cashback Engine`, `Wallet`, `Ledger`, `Withdrawal`, `Fraud`, `Settlement`, `Notification`.

Tạo file `docker-compose.financial.yml`:
```yaml
version: '3.9'

services:
  cashback-engine:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/cashback-engine/standalone.ts
        SERVICE_PORT: 4005
    container_name: luvio-cashback-engine
    restart: always
    ports:
      - "10.0.0.30:4005:4005"
    environment:
      PORT: 4005

  wallet-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/wallet/standalone.ts
        SERVICE_PORT: 4006
    container_name: luvio-wallet-service
    restart: always
    ports:
      - "10.0.0.30:4006:4006"
    environment:
      PORT: 4006
      DATABASE_URL: postgresql://luvio_admin:${POSTGRES_PASSWORD}@10.0.0.40:5432/luvio_financial_core

  ledger-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/ledger/standalone.ts
        SERVICE_PORT: 4007
    container_name: luvio-ledger-service
    restart: always
    ports:
      - "10.0.0.30:4007:4007"
    environment:
      PORT: 4007
      DATABASE_URL: postgresql://luvio_admin:${POSTGRES_PASSWORD}@10.0.0.40:5432/luvio_financial_core

  withdrawal-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/withdrawal/standalone.ts
        SERVICE_PORT: 4008
    container_name: luvio-withdrawal-service
    restart: always
    ports:
      - "10.0.0.30:4008:4008"
    environment:
      PORT: 4008
      DATABASE_URL: postgresql://luvio_admin:${POSTGRES_PASSWORD}@10.0.0.40:5432/luvio_financial_core
      MONGODB_URI: mongodb://10.0.0.40:27017/luvio_business

  fraud-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/fraud/standalone.ts
        SERVICE_PORT: 4009
    container_name: luvio-fraud-service
    restart: always
    ports:
      - "10.0.0.30:4009:4009"
    environment:
      PORT: 4009
      MONGODB_URI: mongodb://10.0.0.40:27017/luvio_business
      REDIS_URL: redis://:${REDIS_PASSWORD}@10.0.0.40:6379

  settlement-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/settlement/standalone.ts
        SERVICE_PORT: 4010
    container_name: luvio-settlement-service
    restart: always
    ports:
      - "10.0.0.30:4010:4010"
    environment:
      PORT: 4010
      DATABASE_URL: postgresql://luvio_admin:${POSTGRES_PASSWORD}@10.0.0.40:5432/luvio_financial_core
      MONGODB_URI: mongodb://10.0.0.40:27017/luvio_business

  notification-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/notification/standalone.ts
        SERVICE_PORT: 4011
    container_name: luvio-notification-service
    restart: always
    ports:
      - "10.0.0.30:4011:4011"
    environment:
      PORT: 4011
      MONGODB_URI: mongodb://10.0.0.40:27017/luvio_business
```

Khởi chạy Server 3:
```bash
docker compose -f docker-compose.financial.yml up -d --build
```

---

### 4.3. Cấu hình Server 2: Cụm Dịch Vụ Nghiệp Vụ Doanh Nghiệp (IP: 10.0.0.20)
Chạy: `Identity`, `User`, `Merchant`, `Transaction`.

Tạo file `docker-compose.business.yml`:
```yaml
version: '3.9'

services:
  identity-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/identity/standalone.ts
        SERVICE_PORT: 4001
    container_name: luvio-identity-service
    restart: always
    ports:
      - "10.0.0.20:4001:4001"
    environment:
      PORT: 4001
      DATABASE_URL: postgresql://luvio_admin:${POSTGRES_PASSWORD}@10.0.0.40:5432/luvio_financial_core
      MONGODB_URI: mongodb://10.0.0.40:27017/luvio_business
      REDIS_URL: redis://:${REDIS_PASSWORD}@10.0.0.40:6379

  user-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/user/standalone.ts
        SERVICE_PORT: 4002
    container_name: luvio-user-service
    restart: always
    ports:
      - "10.0.0.20:4002:4002"
    environment:
      PORT: 4002
      MONGODB_URI: mongodb://10.0.0.40:27017/luvio_business

  merchant-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/merchant/standalone.ts
        SERVICE_PORT: 4003
    container_name: luvio-merchant-service
    restart: always
    ports:
      - "10.0.0.20:4003:4003"
    environment:
      PORT: 4003
      MONGODB_URI: mongodb://10.0.0.40:27017/luvio_business

  transaction-service:
    build:
      context: .
      dockerfile: docker/Dockerfile.service
      args:
        SERVICE_PATH: src/server/microservices/transaction/standalone.ts
        SERVICE_PORT: 4004
    container_name: luvio-transaction-service
    restart: always
    ports:
      - "10.0.0.20:4004:4004"
    environment:
      PORT: 4004
      MONGODB_URI: mongodb://10.0.0.40:27017/luvio_business
      DATABASE_URL: postgresql://luvio_admin:${POSTGRES_PASSWORD}@10.0.0.40:5432/luvio_financial_core
```

Khởi chạy Server 2:
```bash
docker compose -f docker-compose.business.yml up -d --build
```

---

### 4.4. Cấu hình Server 1: Cổng Ingress API Gateway & Frontend (IP: 10.0.0.10)
Server này có IP công khai (Public IP) tiếp nhận traffic người dùng từ Internet, chạy Nginx Reverse Proxy và Node.js API Gateway.

Tạo file `docker-compose.gateway.yml`:
```yaml
version: '3.9'

services:
  api-gateway:
    build:
      context: .
      dockerfile: docker/Dockerfile.gateway
    container_name: luvio-api-gateway
    restart: always
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      NODE_ENV: production
      PORT: 3000
      JWT_SECRET: ${JWT_SECRET}
      DATABASE_URL: postgresql://luvio_admin:${POSTGRES_PASSWORD}@10.0.0.40:5432/luvio_financial_core
      MONGODB_URI: mongodb://10.0.0.40:27017/luvio_business
      REDIS_URL: redis://:${REDIS_PASSWORD}@10.0.0.40:6379
      # Trỏ tới các Microservices trên Server 2 và Server 3 qua mạng riêng:
      IDENTITY_SERVICE_URL: http://10.0.0.20:4001
      USER_SERVICE_URL: http://10.0.0.20:4002
      MERCHANT_SERVICE_URL: http://10.0.0.20:4003
      TRANSACTION_SERVICE_URL: http://10.0.0.20:4004
      CASHBACK_ENGINE_URL: http://10.0.0.30:4005
      WALLET_SERVICE_URL: http://10.0.0.30:4006
      LEDGER_SERVICE_URL: http://10.0.0.30:4007
      WITHDRAWAL_SERVICE_URL: http://10.0.0.30:4008
      FRAUD_SERVICE_URL: http://10.0.0.30:4009
      SETTLEMENT_SERVICE_URL: http://10.0.0.30:4010
      NOTIFICATION_SERVICE_URL: http://10.0.0.30:4011
    deploy:
      resources:
        limits:
          cpus: '2.0'
          memory: 2048M
```

Khởi chạy Server 1:
```bash
docker compose -f docker-compose.gateway.yml up -d --build
```

---

## 5. KỊCH BẢN 3: TRIỂN KHAI CỤM KUBERNETES (EKS / GKE / K3S PRODUCTION)

Với các doanh nghiệp lớn có cụm Kubernetes phân tán (AWS EKS, Google GKE, hoặc K3s on-premise), các file manifests đã được đóng gói sẵn trong thư mục `/deploy/kubernetes/`.

### Bước 5.1: Đóng gói và đẩy Docker Images lên Container Registry
```bash
# Đặt tên registry của doanh nghiệp (ví dụ: AWS ECR hoặc Docker Hub)
REGISTRY=registry.luvio.vn/production

# Build & Push API Gateway
docker build -f docker/Dockerfile.gateway -t $REGISTRY/api-gateway:v2.0 .
docker push $REGISTRY/api-gateway:v2.0

# Build & Push từng Microservice
SERVICES=(identity user merchant transaction cashback-engine wallet ledger withdrawal fraud settlement notification)
PORTS=(4001 4002 4003 4004 4005 4006 4007 4008 4009 4010 4011)

for i in "${!SERVICES[@]}"; do
  SVC=${SERVICES[$i]}
  PORT=${PORTS[$i]}
  echo "Đang đóng gói $SVC trên cổng $PORT..."
  docker build -f docker/Dockerfile.service \
    --build-arg SERVICE_PATH=src/server/microservices/$SVC/standalone.ts \
    --build-arg SERVICE_PORT=$PORT \
    -t $REGISTRY/$SVC:v2.0 .
  docker push $REGISTRY/$SVC:v2.0
done
```

### Bước 5.2: Áp dụng Kubernetes Manifests
```bash
# 1. Tạo Namespace, ResourceQuota & ConfigMap
kubectl apply -f deploy/kubernetes/00-namespace-and-secrets.yaml

# 2. Tạo Secret bảo mật chứa mật khẩu Database & JWT
kubectl create secret generic luvio-secrets \
  --namespace luvio-cashback-prod \
  --from-literal=JWT_SECRET="c8d76a5b4e3f210987654321fedcba0987654321abcdef0123456789abcdef01" \
  --from-literal=DATABASE_URL="postgresql://luvio_admin:LuvioSecPsql_Complex2026!#@postgres-cluster.internal:5432/luvio_financial_core" \
  --from-literal=MONGODB_URI="mongodb://mongo-cluster.internal:27017/luvio_business" \
  --from-literal=REDIS_URL="redis://:LuvioSecRedis_Complex2026!#@redis-cluster.internal:6379"

# 3. Triển khai API Gateway kèm Horizontal Pod Autoscaler (HPA 3 - 20 Pods)
kubectl apply -f deploy/kubernetes/01-gateway-and-hpa.yaml

# 4. Kiểm tra trạng thái Pods và HPA
kubectl get pods -n luvio-cashback-prod -o wide
kubectl get hpa -n luvio-cashback-prod
```

---

## 6. KỊCH BẢN 4: TRIỂN KHAI HYBRID CLOUD VỚI DATABASE MANAGED

Để đạt tính khả dụng cao nhất (**99.99% High Availability SLA**), các doanh nghiệp thường ủy thác cụm cơ sở dữ liệu cho các dịch vụ Managed của Cloud Provider:

| Thành phần | Dịch vụ Cloud Khuyến Nghị | Cấu hình đề xuất |
| :--- | :--- | :--- |
| **PostgreSQL Financial Core** | AWS Aurora PostgreSQL / Google Cloud SQL | Multi-AZ High Availability, Tự động mở rộng Storage |
| **MongoDB Business Store** | MongoDB Atlas Dedicated Cluster | Replica Set M30/M40 (3 Nodes: 1 Primary, 2 Secondaries) |
| **Redis Token Blacklist** | AWS ElastiCache for Redis / Google Cloud Memorystore | Cluster Mode Enabled, Multi-AZ Replication |
| **RabbitMQ Event Mesh** | CloudAMQP Dedicated Cluster / Amazon MQ | 3-node RabbitMQ Cluster with Quorum Queues |
| **File & Image Assets** | Cloudflare R2 / AWS S3 + CloudFront CDN | Zero-egress fee, chống lộ link lưu trữ gốc |

Khi sử dụng dịch vụ Managed, chỉ cần cập nhật các chuỗi kết nối tương ứng vào file `.env` của các máy chủ App Tier.

---

## 7. CẤU HÌNH NGINX REVERSE PROXY, SSL LET'S ENCRYPT & WAF TƯỜNG LỬA

Trên máy chủ Ingress Gateway (Server 1), cài đặt Nginx làm Reverse Proxy đón nhận kết nối HTTPS và phân phối tải vào API Gateway cổng `3000`.

### Bước 7.1: Cài đặt Nginx & Certbot
```bash
sudo apt install -y nginx certbot python3-certbot-nginx
```

### Bước 7.2: Tạo file cấu hình Virtual Host `/etc/nginx/sites-available/luvio.conf`
```nginx
# Cấu hình Upstream phân phối tải
upstream luvio_gateway_backend {
    server 127.0.0.1:3000 max_fails=3 fail_timeout=10s;
    keepalive 64;
}

# Chuyển hướng toàn bộ HTTP sang HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name luvio.deepcode.vn;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

# Cấu hình HTTPS bảo mật chuẩn Enterprise
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name luvio.deepcode.vn;

    # Đường dẫn chứng chỉ SSL Let's Encrypt
    ssl_certificate /etc/letsencrypt/live/luvio.deepcode.vn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/luvio.deepcode.vn/privkey.pem;

    # Cấu hình bảo mật TLS nâng cao (TLSv1.2 & TLSv1.3)
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:50m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;

    # Security Headers chống Clickjacking & XSS
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

    # Giới hạn kích thước tải lên (chứng từ hóa đơn, KYC ảnh)
    client_max_body_size 25M;

    # Gzip nén dữ liệu truyền tải
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # Chuyển tiếp toàn bộ request tới Luvio Gateway
    location / {
        proxy_pass http://luvio_gateway_backend;
        proxy_http_version 1.1;

        # Headers chuẩn định danh Client
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # W3C Distributed Tracing propagation
        proxy_set_header traceparent $http_traceparent;
        proxy_set_header x-request-id $http_x_request_id;

        # Timeout cấu hình phù hợp với giao dịch tài chính
        proxy_connect_timeout 10s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }

    # Cache tĩnh cho file assets (CSS, JS, WebP, SVG)
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://luvio_gateway_backend;
        proxy_cache_valid 200 30d;
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }
}
```

### Bước 7.3: Kích hoạt Virtual Host & Cấp chứng chỉ SSL
```bash
sudo ln -s /etc/nginx/sites-available/luvio.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Cấp chứng chỉ SSL Let's Encrypt miễn phí
sudo certbot --nginx -d luvio.deepcode.vn
```

---

## 8. BẢO MẬT HẠ TẦNG, PHÂN VÙNG MẠNG NỘI BỘ (VPC) & UFW FIREWALL

Áp dụng nguyên tắc **Zero-Trust & Least Privilege** trên từng server bằng tường lửa UFW:

### 8.1. Cấu hình Firewall trên Server 1 (Ingress Gateway)
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp comment 'SSH Port'
sudo ufw allow 80/tcp comment 'HTTP Web'
sudo ufw allow 443/tcp comment 'HTTPS Web'
# Cho phép giao tiếp nội bộ qua VPC
sudo ufw allow from 10.0.0.0/24
sudo ufw enable
```

### 8.2. Cấu hình Firewall trên Server 2, Server 3 và Server 4
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp comment 'SSH Port qua VPN/Bastion'
# CHỈ CHO PHÉP MẠNG NỘI BỘ 10.0.0.0/24 TRUY CẬP CỔNG DỊCH VỤ VÀ DATABASE
sudo ufw allow from 10.0.0.0/24 to any port 4001:4011 proto tcp
sudo ufw allow from 10.0.0.0/24 to any port 5432 proto tcp
sudo ufw allow from 10.0.0.0/24 to any port 27017 proto tcp
sudo ufw allow from 10.0.0.0/24 to any port 6379 proto tcp
sudo ufw allow from 10.0.0.0/24 to any port 5672 proto tcp
sudo ufw enable
```

---

## 9. CHIẾN LƯỢC SAO LƯU TỰ ĐỘNG & KHÔI PHỤC THẢM HỌA (BACKUP & DISASTER RECOVERY)

Dữ liệu tài chính bút toán kép của Luvio là bất biến. Mọi sự mất mát dữ liệu đều gây thiệt hại tài chính nghiêm trọng.

### 9.1. Tạo Script sao lưu tự động `/opt/scripts/backup-databases.sh`
```bash
#!/bin/bash
set -e

BACKUP_DIR="/opt/backups/$(date +%Y-%m-%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

echo "[$(date)] Bắt đầu sao lưu PostgreSQL Financial Core..."
docker exec luvio-postgres pg_dump -U luvio_admin -d luvio_financial_core -F c -b -v -f /tmp/postgres_backup.dump
docker cp luvio-postgres:/tmp/postgres_backup.dump "$BACKUP_DIR/luvio_financial_core.dump"

echo "[$(date)] Bắt đầu sao lưu MongoDB Business Store..."
docker exec luvio-mongodb mongodump --db luvio_business --out /tmp/mongodump
docker cp luvio-mongodb:/tmp/mongodump/luvio_business "$BACKUP_DIR/mongodb_business"

# Nén toàn bộ bản sao lưu
tar -czf "$BACKUP_DIR.tar.gz" -C "/opt/backups" "$(basename "$BACKUP_DIR")"
rm -rf "$BACKUP_DIR"

# Đẩy bản sao lưu lên Cloud Storage (AWS S3 hoặc Cloudflare R2)
# aws s3 cp "$BACKUP_DIR.tar.gz" s3://luvio-cold-backup/database/

# Xóa các bản sao lưu cũ hơn 30 ngày trên máy chủ nội bộ
find /opt/backups -name "*.tar.gz" -type f -mtime +30 -delete

echo "[$(date)] Hoàn tất sao lưu an toàn!"
```

### 9.2. Đặt lịch chạy sao lưu tự động bằng Cron (Mỗi 6 tiếng một lần)
```bash
sudo chmod +x /opt/scripts/backup-databases.sh
sudo crontab -e
```
Thêm dòng sau vào crontab:
```cron
0 */6 * * * /opt/scripts/backup-databases.sh >> /var/log/luvio-backup.log 2>&1
```

### 9.3. Quy trình khôi phục dữ liệu khẩn cấp (Disaster Recovery Restore)
Khi xảy ra sự cố hỏng ổ cứng hoặc server:
```bash
# Khôi phục PostgreSQL từ file dump
docker exec -i luvio-postgres pg_restore -U luvio_admin -d luvio_financial_core --clean --if-exists < luvio_financial_core.dump

# Khôi phục MongoDB
docker cp ./mongodb_business luvio-mongodb:/tmp/restore_dir
docker exec luvio-mongodb mongorestore --db luvio_business /tmp/restore_dir
```

---

## 10. QUY TRÌNH TRIỂN KHAI KHÔNG GIÁN ĐOẠN (ZERO-DOWNTIME DEPLOYMENT & CI/CD)

Khi cập nhật phiên bản code mới, hệ thống áp dụng kỹ thuật **Rolling Update** để đảm bảo người dùng đang mua sắm không bị đứt quãng giao dịch.

### 10.1. Script triển khai cập nhật nhanh trên Server `/opt/scripts/deploy-update.sh`
```bash
#!/bin/bash
set -e

echo "=== [LUVIO ZERO-DOWNTIME DEPLOYMENT] ==="
cd /opt/luvio-cashback

# 1. Kéo mã nguồn mới nhất từ nhánh main
git fetch origin main
git pull origin main

# 2. Xây dựng lại images phiên bản mới ở chế độ background
docker compose build

# 3. Nâng cấp từng service theo cơ chế rolling (không gián đoạn)
docker compose up -d --no-deps --scale api-gateway=2 --no-recreate api-gateway
sleep 5
docker compose up -d --no-deps api-gateway
docker compose up -d --no-deps cashback-engine transaction-service wallet-service ledger-service

# 4. Dọn dẹp images cũ không dùng để tiết kiệm ổ cứng
docker image prune -f

echo "=== [TRIỂN KHAI HOÀN TẤT THÀNH CÔNG] ==="
```

### 10.2. Pipeline GitHub Actions Mẫu (`.github/workflows/deploy-production.yml`)
```yaml
name: Production Deployment Pipeline

on:
  push:
    branches: [ main ]

jobs:
  test-and-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run build

  deploy:
    needs: test-and-lint
    runs-on: ubuntu-latest
    steps:
      - name: Deploy via SSH to Production Server
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.PROD_SERVER_IP }}
          username: ${{ secrets.PROD_SERVER_USER }}
          key: ${{ secrets.PROD_SERVER_SSH_KEY }}
          script: |
            /opt/scripts/deploy-update.sh
```

---

## 11. XỬ LÝ SỰ CỐ THƯỜNG GẶP (TROUBLESHOOTING RUNBOOK)

### Sự cố 1: Microservice không kết nối được tới Database (Connection Refused)
- **Triệu chứng:** Container log báo `ECONNREFUSED 10.0.0.40:5432` hoặc `MongoNetworkError`.
- **Nguyên nhân:** Tường lửa UFW chưa mở cổng cho IP nội bộ, hoặc container cơ sở dữ liệu chưa sẵn sàng (`healthy`).
- **Cách khắc phục:**
  ```bash
  # Kiểm tra kết nối từ Server App tới Server Database
  nc -zv 10.0.0.40 5432
  nc -zv 10.0.0.40 27017

  # Kiểm tra trạng thái tường lửa trên Server 4 (Database)
  sudo ufw status verbose
  ```

### Sự cố 2: Dead Letter Queue (DLQ) có nhiều sự kiện lỗi `UNRESOLVED`
- **Triệu chứng:** Quản trị viên thấy cảnh báo trong Tab SRE của Admin Dashboard hoặc API `/api/v1/gateway/dlq` trả về số lượng `unresolved > 0`.
- **Nguyên nhân:** Webhook từ sàn đối tác (Shopee, Lazada, TikTok) bị quá tải trả về HTTP 504 Timeout sau 3 lần retry.
- **Cách khắc phục:**
  1. Mở Admin Dashboard $\rightarrow$ Tab **Hạ Tầng SRE & Microservices** $\rightarrow$ Mục **Dead Letter Queue**.
  2. Bấm xem **Chi tiết Payload** để xác định lỗi mạng.
  3. Bấm **"Re-play sự kiện ngay"** để hệ thống đẩy lại vào sổ cái PostgreSQL tự động.

### Sự cố 3: Nghi vấn gian lận tài khoản spam đơn hoặc bot cày hoa hồng
- **Triệu chứng:** Điểm rủi ro Fraud Detection $\ge 70$, hoặc một IP tạo hàng chục tài khoản cùng lúc.
- **Cách khắc phục:**
  1. Vào Tab SRE $\rightarrow$ Mục **Quản Lý Phiên Đăng Nhập & Thu Hồi Token**.
  2. Bấm nút **"Thu hồi tất cả phiên"** của User ID nghi vấn.
  3. Toàn bộ token JWT của đối tượng lập tức bị đưa vào Blacklist Redis/Memory, ngắt quyền truy cập trong `< 1ms`.

### Sự cố 4: Server bị nghẽn RAM do rò rỉ bộ nhớ (Memory Leak)
- **Triệu chứng:** `htop` báo RAM đạt 95%+, hệ thống chậm chạp.
- **Cách phòng chống:** Toàn bộ file `docker-compose.yml` của dự án đã chỉ định giới hạn tài nguyên cứng (`deploy.resources.limits.memory: 256M - 1024M`). Docker daemon sẽ tự động khởi động lại container bị vượt ngưỡng mà không làm sập OS hoặc ảnh hưởng đến Database.

---

## 12. BẢNG KIỂM TRA NGHIỆM THU TRƯỚC KHI GO-LIVE (CHECKLIST)

Trước khi công bố dịch vụ cho người dùng thực tế:

- [ ] Đã đổi toàn bộ mật khẩu mặc định trong `.env` (Postgres, Mongo, Redis, RabbitMQ, JWT Secret).
- [ ] Không có bất kỳ cổng database (`5432`, `27017`, `6379`, `5672`) nào bị hở ra Public IP.
- [ ] Chứng chỉ SSL Let's Encrypt đã cài đặt và cấu hình tự động gia hạn (`certbot renew --dry-run`).
- [ ] Toàn bộ 16 containers (hoặc 12 microservices pods) đều báo trạng thái `HEALTHY`.
- [ ] Kiểm tra API Health: `curl -s https://luvio.deepcode.vn/api/v1/gateway/health | jq .status` trả về `"HEALTHY"`.
- [ ] Kiểm tra Sharding: `curl -s https://luvio.deepcode.vn/api/v1/gateway/sharding-metrics | jq .success` trả về `true`.
- [ ] Đã chạy thử nghiệm đặt đơn hàng mẫu và bấm Re-play sự kiện DLQ.
- [ ] Đã cấu hình Cron backup tự động hàng ngày đẩy lên Cloud Storage.
- [ ] Đã kiểm tra giao diện Admin Dashboard tại `/admin-dashboard` hoạt động đầy đủ 5 tabs nghiệp vụ.
