# Crypto Portfolio Manager

Ứng dụng web quản lý danh mục đầu tư crypto với giá thực tế từ CoinGecko.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, shadcn/ui, Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **Charts**: Recharts
- **Deploy**: Vercel

---

## Hướng dẫn cài đặt

### Yêu cầu
- **Node.js 18+** (tải tại https://nodejs.org)
- Tài khoản [Supabase](https://supabase.com) (miễn phí)
- Tài khoản [Vercel](https://vercel.com) (miễn phí)

---

### Bước 1: Cài Node.js 18+

Tải và cài tại: https://nodejs.org/en/download (chọn LTS)

Kiểm tra: `node --version` → phải là v18.x trở lên

---

### Bước 2: Setup Supabase

1. Vào https://app.supabase.com → **New Project**
2. Điền tên project, mật khẩu database, chọn region (Singapore)
3. Sau khi tạo xong, vào **SQL Editor** → paste nội dung file `supabase/migrations/001_initial.sql` → **Run**
4. Vào **Settings** → **API** → copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

### Bước 3: Cài dependencies

```bash
cd crypto-portfolio
npm install
```

---

### Bước 4: Cấu hình environment variables

```bash
cp .env.local.example .env.local
```

Mở `.env.local` và điền:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
```

---

### Bước 5: Chạy development

```bash
npm run dev
```

Mở http://localhost:3000

---

### Bước 6: Deploy lên Vercel

#### Cách 1: Dùng Vercel CLI
```bash
npm install -g vercel
vercel
# Làm theo hướng dẫn, thêm env variables khi được hỏi
```

#### Cách 2: Dùng GitHub
1. Push code lên GitHub
2. Vào https://vercel.com → **New Project** → Import từ GitHub
3. Thêm Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click **Deploy**

---

## Tính năng

- **Auth**: Đăng ký, đăng nhập bằng email/password
- **Dashboard**: Tổng quan toàn bộ danh mục, P&L, biến động 24h
- **Danh mục**: Tạo/xóa nhiều danh mục, xem chi tiết
- **Tài sản**: Tìm kiếm và thêm crypto từ CoinGecko, mua/bán/xóa
- **Live Price**: Giá cập nhật mỗi 60 giây từ CoinGecko API (free)
- **Charts**: Biểu đồ phân bổ tài sản (pie chart)
- **Giao dịch**: Lịch sử mua/bán đầy đủ

---

## CoinGecko API

Ứng dụng dùng CoinGecko API free tier (không cần API key):
- Giới hạn: 30 requests/phút
- Giá được cache 60 giây để tránh rate limit

Nếu bạn có API key Pro, thêm vào `.env.local`:
```
COINGECKO_API_KEY=CG-xxx
```

---

## Cấu trúc thư mục

```
crypto-portfolio/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Login, Register
│   ├── (dashboard)/       # Dashboard, Portfolios, Transactions
│   └── api/               # API routes (prices, search)
├── components/
│   ├── ui/                # shadcn/ui base components
│   ├── auth/              # Auth forms
│   ├── portfolio/         # Portfolio, holding components
│   ├── charts/            # Recharts components
│   └── layout/            # Sidebar, Header
├── lib/
│   ├── supabase/          # Supabase client (browser + server)
│   ├── actions/           # Server Actions
│   ├── coingecko.ts       # CoinGecko API helpers
│   └── utils.ts           # Utility functions
├── supabase/
│   └── migrations/        # SQL schema
└── types/                 # TypeScript types
```
