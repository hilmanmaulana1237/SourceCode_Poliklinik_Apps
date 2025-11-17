# Sistem Antrian Poliklinik

Aplikasi manajemen antrian modern untuk poliklinik/puskesmas yang dibangun dengan Laravel 12, Filament 4 (Admin Panel), dan React 19 (Display Interface).

![Laravel](https://img.shields.io/badge/Laravel-12.x-FF2D20?logo=laravel)
![Filament](https://img.shields.io/badge/Filament-4.x-FDAE4B)
![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?logo=php)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript)

## 📋 Daftar Isi

- [Fitur Utama](#-fitur-utama)
- [Teknologi](#-teknologi)
- [Struktur Database](#-struktur-database)
- [Instalasi](#-instalasi)
- [Konfigurasi](#-konfigurasi)
- [Penggunaan](#-penggunaan)
- [Screenshot](#-screenshot)
- [API Documentation](#-api-documentation)
- [Kontributor](#-kontributor)
- [Lisensi](#-lisensi)

## ✨ Fitur Utama

### Admin Panel (Filament)

- **Manajemen Layanan**
  - Buat dan kelola berbagai jenis layanan (Poli Umum, Poli Gigi, KIA, Farmasi, dll.)
  - Atur prefix tiket per layanan (A, B, C, dst.)
  - Aktifkan/nonaktifkan layanan secara dinamis

- **Manajemen Loket/Counter**
  - Kelola loket/counter untuk setiap layanan
  - Assign layanan ke loket tertentu
  - Status loket (aktif/nonaktif)

- **Pengelolaan Tiket**
  - Generate nomor antrian otomatis
  - Format tiket: `[PREFIX]-[NUMBER]` (contoh: A-001, B-025)
  - Status tiket: Menunggu, Dipanggil, Selesai, Batal
  - Panggil tiket berikutnya atau ulangi panggilan
  - Cetak tiket (opsional)

- **Sistem Panggilan**
  - Panggil antrian berikutnya per loket
  - Recall untuk mengulang panggilan
  - Riwayat panggilan tersimpan di database
  - Broadcast realtime ke layar display

- **Reset Harian Otomatis**
  - Reset nomor antrian setiap hari
  - Dimulai dari 001 untuk setiap layanan
  - Berjalan otomatis via scheduler

- **Dashboard & Laporan**
  - Ringkasan antrian harian
  - Statistik per layanan
  - Monitoring realtime

### Display Interface (React)

- **Tampilan Antrian Realtime**
  - Nomor tiket yang sedang dipanggil
  - Counter/loket tujuan
  - Daftar antrian berikutnya
  - Multi-layanan dalam satu tampilan

- **Notifikasi Suara Otomatis**
  - Text-to-Speech (TTS) bahasa Indonesia
  - Pengumuman otomatis saat ada panggilan baru
  - Format: "Nomor antrian [PREFIX] [NUMBER] silakan ke [COUNTER]"

- **Update Realtime**
  - WebSocket connection (Laravel Reverb/Pusher)
  - Fallback polling untuk koneksi stabil
  - Instant update tanpa refresh

- **UI Modern & Responsif**
  - Tailwind CSS 4
  - shadcn/ui components
  - Dark mode support
  - Optimized untuk TV display

## 🛠 Teknologi

### Backend
- **Laravel 12** - PHP Framework
- **Filament 4** - Admin Panel Framework
- **SQLite/MySQL** - Database
- **Laravel Sanctum** - API Authentication
- **Laravel Queue** - Background Jobs
- **Laravel Broadcasting** - Realtime Events

### Frontend
- **React 19** - UI Library
- **TypeScript** - Type Safety
- **Inertia.js 2** - Modern Monolith
- **Vite 7** - Build Tool
- **Tailwind CSS 4** - Styling
- **shadcn/ui** - Component Library
- **Radix UI** - Headless Components
- **Lucide React** - Icons

### Realtime & API
- **Laravel Echo** - WebSocket Client
- **Reverb** - WebSocket Server
- **RESTful API** - Public Endpoints

## 📊 Struktur Database

### Services (Layanan)
```
- id (Primary Key)
- code (Unique, e.g., "POLI-UMUM")
- name (e.g., "Poli Umum")
- prefix (e.g., "A")
- is_active (Boolean)
- timestamps
```

### Counters (Loket)
```
- id (Primary Key)
- name (e.g., "Loket 1")
- service_id (Foreign Key → services)
- is_active (Boolean)
- timestamps
```

### Tickets (Tiket Antrian)
```
- id (Primary Key)
- service_id (Foreign Key → services)
- number_int (Integer, 1-999)
- number_str (String, e.g., "A-001")
- status (Enum: waiting|called|done|cancelled)
- called_at (Timestamp, nullable)
- counter_id (Foreign Key → counters, nullable)
- finished_at (Timestamp, nullable)
- timestamps
- UNIQUE(service_id, number_int)
```

### Calls (Riwayat Panggilan)
```
- id (Primary Key)
- ticket_id (Foreign Key → tickets)
- counter_id (Foreign Key → counters)
- user_id (Foreign Key → users)
- type (Enum: call|recall)
- timestamps
```

### Users
```
- id (Primary Key)
- name
- email (Unique)
- password
- role (administrator|admin|user)
- timestamps
```

### ERD Diagram
```
services ──┬─< tickets
           └─< counters
                    │
counters ───────────┼─< calls
                    │
tickets ────────────┼─< calls
                    │
users ──────────────┘
```

## 🚀 Instalasi

### Requirements
- PHP >= 8.2
- Composer
- Node.js >= 20.x
- NPM/PNPM
- SQLite atau MySQL
- (Opsional) Laragon/XAMPP/MAMP

### Langkah Instalasi

1. **Clone Repository**
```bash
git clone https://github.com/username/aplikasi-poliklinik.git
cd aplikasi-poliklinik
```

2. **Install Dependencies Backend**
```bash
composer install
```

3. **Install Dependencies Frontend**
```bash
npm install
# atau
pnpm install
```

4. **Setup Environment**
```bash
cp .env.example .env
php artisan key:generate
```

5. **Konfigurasi Database**

Edit file `.env`:
```env
DB_CONNECTION=sqlite
# Atau untuk MySQL:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=poliklinik
# DB_USERNAME=root
# DB_PASSWORD=
```

Untuk SQLite, buat file database:
```bash
touch database/database.sqlite
# Windows PowerShell:
# New-Item database/database.sqlite
```

6. **Migrasi Database**
```bash
php artisan migrate --seed
```

7. **Buat Admin User**
```bash
php artisan make:filament-user
```
Input nama, email, dan password untuk admin.

8. **Build Assets**
```bash
npm run build
```

## ⚙️ Konfigurasi

### Broadcasting (Realtime)

1. **Setup Laravel Reverb**

Jika belum terinstall:
```bash
composer require laravel/reverb
php artisan reverb:install
```

2. **Update .env**
```env
BROADCAST_CONNECTION=reverb

REVERB_APP_ID=local
REVERB_APP_KEY=local
REVERB_APP_SECRET=local
REVERB_HOST=127.0.0.1
REVERB_PORT=8080
REVERB_SCHEME=http

VITE_REVERB_APP_KEY="${REVERB_APP_KEY}"
VITE_REVERB_HOST="${REVERB_HOST}"
VITE_REVERB_PORT="${REVERB_PORT}"
VITE_REVERB_SCHEME="${REVERB_SCHEME}"
```

3. **Publish Config**
```bash
php artisan vendor:publish --provider="Laravel\Reverb\ReverbServiceProvider"
```

### Queue Configuration

Update `.env`:
```env
QUEUE_CONNECTION=database
```

Jangan lupa jalankan queue worker:
```bash
php artisan queue:listen --tries=1
```

### CORS (untuk Development)

Edit `config/cors.php`:
```php
'paths' => ['api/*', 'broadcasting/*'],
'allowed_origins' => ['http://localhost:5173', 'http://localhost:8000'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => false,
```

### Scheduler (Auto Reset Harian)

Tambahkan ke crontab:
```bash
* * * * * cd /path-to-your-project && php artisan schedule:run >> /dev/null 2>&1
```

Atau jalankan manual di development:
```bash
php artisan schedule:work
```

## 📖 Penggunaan

### Development Mode

Jalankan semua service sekaligus:
```bash
composer dev
```

Atau jalankan satu per satu:

**Terminal 1 - Laravel Server**
```bash
php artisan serve
```

**Terminal 2 - Queue Worker**
```bash
php artisan queue:listen --tries=1
```

**Terminal 3 - Reverb (WebSocket)**
```bash
php artisan reverb:start
```

**Terminal 4 - Vite Dev Server**
```bash
npm run dev
```

### Akses Aplikasi

- **Admin Panel**: http://localhost:8000/admin
- **Display Antrian**: http://localhost:8000/queue/display
- **Ambil Tiket**: http://localhost:8000/queue/ticket
- **Management**: http://localhost:8000/queue/management

### Production Deployment

1. **Build Assets**
```bash
npm run build
```

2. **Optimize Laravel**
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

3. **Setup Queue Worker (Supervisor)**

Buat file `/etc/supervisor/conf.d/laravel-worker.conf`:
```ini
[program:laravel-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /path-to-app/artisan queue:work --sleep=3 --tries=3
autostart=true
autorestart=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/path-to-app/storage/logs/worker.log
```

4. **Setup Reverb (PM2)**
```bash
pm2 start "php artisan reverb:start" --name reverb
pm2 save
pm2 startup
```

## 📸 Screenshot

### Admin Panel
```
[Dashboard Filament]
- Widget antrian per layanan
- Statistik harian
- Quick actions
```

### Display Antrian
```
[Layar Display]
┌─────────────────────┬─────────────────────┐
│ POLI UMUM          │ POLI GIGI          │
│ A-025              │ B-012              │
│ → Loket 1          │ → Loket Gigi       │
│                    │                    │
│ Berikutnya:        │ Berikutnya:        │
│ • A-026            │ • B-013            │
│ • A-027            │ • B-014            │
│ • A-028            │ • B-015            │
└─────────────────────┴─────────────────────┘
```

## 🔌 API Documentation

### Public Endpoints

#### Get All Queue Status
```http
GET /api/status
```

Response:
```json
[
  {
    "service": "Poli Umum",
    "current": "A-025",
    "counter": "Loket 1",
    "next": ["A-026", "A-027", "A-028"]
  },
  {
    "service": "Poli Gigi",
    "current": "B-012",
    "counter": "Loket Gigi",
    "next": ["B-013", "B-014"]
  }
]
```

#### Get Queue Status by Service
```http
GET /api/status/{service_id}
```

Response:
```json
{
  "service": "Poli Umum",
  "current": "A-025",
  "counter": "Loket 1",
  "next": ["A-026", "A-027", "A-028"]
}
```

### Admin/Authenticated Endpoints

#### Create Ticket
```http
POST /api/tickets
Content-Type: application/json

{
  "service_id": 1
}
```

Response:
```json
{
  "id": 123,
  "service_id": 1,
  "number_int": 25,
  "number_str": "A-025",
  "status": "waiting",
  "created_at": "2025-11-17T10:30:00.000000Z"
}
```

#### Call Next Ticket
```http
POST /api/call/next
Content-Type: application/json

{
  "counter_id": 1
}
```

Response:
```json
{
  "id": 123,
  "number_str": "A-025",
  "status": "called",
  "counter_id": 1,
  "called_at": "2025-11-17T10:35:00.000000Z"
}
```

#### Recall Ticket
```http
POST /api/call/{ticket_id}/recall
```

### WebSocket Events

**Channel**: `queue`

**Event**: `ticket.called`

Payload:
```json
{
  "id": 123,
  "service": "Poli Umum",
  "prefix": "A",
  "number_int": 25,
  "number_str": "A-025",
  "counter": "Loket 1",
  "called_at": "2025-11-17T10:35:00.000000Z"
}
```

## 🔧 Customization

### Ubah Prefix Tiket

Edit seeder atau langsung dari Filament Admin:
```php
// database/seeders/ServiceSeeder.php
Service::create([
    'code' => 'POLI-UMUM',
    'name' => 'Poli Umum',
    'prefix' => 'A', // Ubah prefix di sini
    'is_active' => true,
]);
```

### Ubah Waktu Reset Harian

Edit `app/Console/Kernel.php`:
```php
protected function schedule(Schedule $schedule)
{
    $schedule->command('queue:daily-reset')
        ->dailyAt('06:00'); // Ubah jam reset di sini
}
```

### Ubah Batas Maksimal Tiket

Default 999 per hari. Edit di `QueueController.php`:
```php
$num = ($last ?? 0) + 1;
if ($num > 999) { // Ubah limit di sini
    abort(422, 'Kuota tiket habis untuk hari ini');
}
```

### Customize Display UI

Edit file React di `resources/js/pages/queue/display.tsx`

## 🧪 Testing

Jalankan test suite:
```bash
php artisan test
```

Atau dengan Pest:
```bash
./vendor/bin/pest
```

## 🐛 Troubleshooting

### WebSocket Tidak Terkoneksi

1. Pastikan Reverb berjalan: `php artisan reverb:start`
2. Cek port tidak bentrok (default 8080)
3. Pastikan konfigurasi `.env` sudah benar
4. Clear config cache: `php artisan config:clear`

### Suara TTS Tidak Keluar

1. Pastikan browser mendukung Web Speech API (Chrome/Edge recommended)
2. Izinkan autoplay audio di browser
3. Cek volume sistem
4. Coba browser lain jika masalah persisten

### Queue Tidak Jalan

1. Pastikan queue connection di `.env` sudah benar
2. Jalankan queue worker: `php artisan queue:listen`
3. Cek database tables `jobs` dan `failed_jobs`
4. Restart queue: `php artisan queue:restart`

### Nomor Tiket Tidak Reset

1. Cek scheduler berjalan: `php artisan schedule:work`
2. Atau jalankan manual: `php artisan queue:daily-reset`
3. Setup cron job di production

## 🤝 Kontributor

- **Developer**: [Your Name]
- **Project**: Tugas MPPL - Aplikasi Poliklinik
- **Tahun**: 2025

## 📝 Lisensi

Aplikasi ini dibuat untuk keperluan akademik/tugas kuliah.

## 🙏 Acknowledgments

- [Laravel](https://laravel.com)
- [Filament](https://filamentphp.com)
- [React](https://react.dev)
- [Inertia.js](https://inertiajs.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com)

## 📧 Support

Jika ada pertanyaan atau issues, silakan buat issue di repository ini atau hubungi:
- Email: your.email@example.com
- GitHub: [@yourusername](https://github.com/yourusername)

---

**Made with ❤️ for better healthcare queue management**
