# Panduan Instalasi - Inventaris Toko

## 1. Informasi Project

Aplikasi Inventaris Toko menggunakan:

- Backend: NestJS

- Frontend: React dan Vite

- Database: PostgreSQL dengan Prisma

- Authentication: JWT dan bcrypt

- Security: Helmet, ValidationPipe, CORS, dan Throttler

## 2. Struktur Project

```text
inventaris-web/
|-- inventaris-be/
|-- inventaris-fe/
|-- PANDUAN-INSTALASI.md
```

## 3. Persyaratan

- Node.js dan npm

- PostgreSQL dan pgAdmin

- Visual Studio Code

Cek instalasi dengan `node -v` dan `npm -v`.

## 4. Konfigurasi Database

Buat database bernama `inventaris` melalui pgAdmin.

Project menggunakan PostgreSQL port **1215**.

Sesuaikan DATABASE_URL pada file `.env`:

`DATABASE_URL="postgresql://USER:PASSWORD@localhost:1215/inventaris?schema=public"`

Jangan menghapus database lain yang sudah ada.

## 5. Instalasi Backend

Masuk ke folder `inventaris-be`, kemudian jalankan:

```powershell

npm install

Copy-Item .env.example .env

```

Sesuaikan DATABASE_URL dan JWT_SECRET pada `.env`.

Jalankan migrasi:

```powershell

npx prisma migrate deploy

npx prisma generate

```

Jalankan backend:

```powershell

npm run start:dev

```

Backend berjalan di `http://localhost:3001`.

## 6. Instalasi Frontend

Buka terminal baru, masuk ke folder `inventaris-fe`, lalu jalankan:

```powershell

npm install

npm run dev

```

Frontend berjalan di `http://localhost:5173`.

## 7. Fitur Authentication

- Registrasi akun.

- Login menggunakan email dan password.

- Password disimpan menggunakan bcrypt hashing.

- Autentikasi menggunakan JWT.

- Logout.

Endpoint:

| Method | Endpoint | Fungsi |

|---|---|---|

| POST | `/auth/register` | Registrasi |

| POST | `/auth/login` | Login |

## 8. Keamanan API

Endpoint kategori dan produk dilindungi JWT.

Gunakan header:

`Authorization: Bearer TOKEN_JWT`

Fitur keamanan:

- JWT Authentication dan Passport Strategy.

- Auth Guard untuk melindungi endpoint.

- bcrypt untuk hashing password.

- Helmet untuk HTTP security headers.

- ValidationPipe untuk validasi input.

- CORS untuk pembatasan origin.

- Throttler untuk rate limiting.

## 9. Pemeriksaan Project

Backend:

```powershell

npm run build

npm run lint

```

Frontend:

```powershell

npm run build

npm run lint

```

Pastikan semua perintah selesai tanpa error.

## 10. Troubleshooting

| Masalah | Solusi |

|---|---|

| P1000 | Periksa username dan password PostgreSQL. |

| P1001 | Pastikan PostgreSQL berjalan pada port 1215. |

| Database tidak ditemukan | Periksa nama database pada DATABASE_URL. |

| JWT_SECRET tidak ditemukan | Periksa file `.env`. |

| Failed to fetch | Pastikan backend berjalan pada port 3001. |

| CORS error | Pastikan frontend menggunakan port 5173. |

| 401 Unauthorized | Login kembali dan periksa token. |

| EADDRINUSE | Periksa apakah port sedang digunakan. |

## 11. Catatan

- Jangan commit file `.env`.

- Gunakan `.env.example` sebagai template.

- Jangan menjalankan `prisma migrate reset` pada database berisi data penting.

- Backend dan frontend harus berjalan bersamaan.
