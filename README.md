# Inventaris Web

Aplikasi web untuk mengelola data inventaris barang. Project ini dikembangkan menggunakan **NestJS** pada backend, **React + TypeScript + Vite** pada frontend, serta **PostgreSQL** dengan **Prisma ORM** sebagai database.

Pada pengembangan Week 12 dan Week 13, project dilengkapi pengujian backend, optimasi query database, serta fitur pembuatan draft data produk menggunakan **Google Gemini AI**.

> **Catatan:** Project ini didokumentasikan sesuai implementasi pada repository. Deployment tidak menjadi bagian dari hasil akhir yang diminta.

## Daftar Isi

- [Fitur Aplikasi](#fitur-aplikasi)
- [Teknologi](#teknologi)
- [Struktur Project](#struktur-project)
- [Persyaratan](#persyaratan)
- [Instalasi dan Menjalankan Project](#instalasi-dan-menjalankan-project)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Database dan Migration](#database-dan-migration)
- [Fitur Gemini AI](#fitur-gemini-ai)
- [Pengujian](#pengujian)
- [Dokumentasi Tampilan](#dokumentasi-tampilan)
- [Keamanan](#keamanan)

## Fitur Aplikasi

### Manajemen autentikasi
- Registrasi dan login pengguna.
- Autentikasi menggunakan JWT.
- Endpoint yang memerlukan autentikasi dilindungi dengan JWT Guard.

### Manajemen kategori
- Mengelola data kategori barang.
- Kategori digunakan sebagai relasi pada data produk.

### Manajemen produk
- Mengelola data produk inventaris.
- Data produk mencakup nama, SKU, deskripsi, harga, stok, batas minimum stok, dan kategori.
- Mendukung pencarian produk berdasarkan nama.
- Mendukung filter produk berdasarkan kategori.
- Validasi data request menggunakan DTO dan `ValidationPipe`.

### Pengujian dan optimasi
- Unit test untuk menguji bagian-bagian backend.
- End-to-end (E2E) test untuk menguji alur API.
- Pengukuran test coverage.
- Index database pada kolom `Product.categoryId` dan `Product.createdAt`.

### Integrasi Google Gemini AI
- Membuat draft **nama produk** dan **deskripsi produk** berdasarkan input pengguna.
- Permintaan AI diproses oleh backend melalui endpoint `POST /ai/product-draft`.
- Endpoint AI dilindungi autentikasi JWT.
- Hasil AI ditampilkan sebagai draft yang dapat diperiksa dan diedit pengguna.
- Data tidak disimpan otomatis oleh AI. Pengguna tetap mengisi atau memeriksa SKU, kategori, harga, stok, dan batas minimum stok, lalu menyimpan produk melalui fitur produk yang tersedia.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | NestJS, TypeScript, Node.js |
| Database | PostgreSQL |
| ORM dan migration | Prisma |
| Autentikasi | JWT, Passport |
| Validasi | class-validator, class-transformer |
| Keamanan HTTP | Helmet |
| AI | Google Gemini melalui `@google/genai` |
| Testing | Vitest, Supertest |
| Build frontend | Vite |
| Build backend | Nest CLI |

## Struktur Project

```text
inventaris-web/
├── inventaris-be/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── ai/
│   │   ├── auth/
│   │   ├── common/
│   │   ├── ...
│   │   └── main.ts
│   ├── test/
│   ├── .env.example
│   ├── package.json
│   └── prisma.config.ts
├── inventaris-fe/
│   ├── src/
│   │   ├── api.ts
│   │   ├── App.tsx
│   │   └── ...
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   └── screenshots/
└── README.md
```

## Persyaratan

Pastikan perangkat sudah memiliki:
- Node.js dan npm.
- PostgreSQL yang berjalan.
- Git (jika mengambil project dari GitHub).

## Instalasi dan Menjalankan Project

Jalankan perintah dari terminal PowerShell atau terminal lain yang sesuai.

### 1. Clone repository

```bash
git clone https://github.com/Aksar4/WEB-PRAKTIKUM_Cikal-Chrestella-Cora.git
cd WEB-PRAKTIKUM_Cikal-Chrestella-Cora
```

### 2. Menyiapkan backend

```bash
cd inventaris-be
npm install
```

Salin `.env.example` menjadi `.env`, kemudian isi nilai environment sesuai konfigurasi PostgreSQL dan akun Gemini milik sendiri. Jangan menggunakan nilai contoh sebagai kredensial sungguhan.

Jalankan migration database lokal:

```bash
npx prisma migrate dev
```

Generate Prisma Client jika diperlukan:

```bash
npx prisma generate
```

Jalankan backend dalam mode development:

```bash
npm run start:dev
```

Backend secara default berjalan pada:

```text
http://localhost:3001
```

### 3. Menyiapkan frontend

Buka terminal baru:

```bash
cd inventaris-fe
npm install
npm run dev
```

Vite akan menampilkan alamat lokal frontend pada terminal. Umumnya alamatnya `http://localhost:5173`. Jika port tersebut sedang digunakan, Vite dapat memilih port lain.

Pastikan konfigurasi alamat API pada `inventaris-fe/src/api.ts` mengarah ke alamat backend lokal ketika menjalankan aplikasi secara lokal.

### 4. Build production lokal

Build backend:

```bash
cd inventaris-be
npm run build
```

Build frontend:

```bash
cd inventaris-fe
npm run build
```

Hasil build frontend berada di folder `inventaris-fe/dist`, sedangkan hasil build backend berada di folder `inventaris-be/dist`.

## Konfigurasi Environment

Backend menggunakan file `.env` di dalam folder `inventaris-be`.

Contoh variabel yang diperlukan:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/inventaris?schema=public"
JWT_SECRET="GANTI_DENGAN_SECRET_RANDOM_MINIMAL_32_KARAKTER"
GEMINI_API_KEY="ISI_DENGAN_API_KEY_GEMINI_MILIK_SENDIRI"
```

Keterangan:

| Variabel | Kegunaan |
|---|---|
| `DATABASE_URL` | Connection string PostgreSQL |
| `JWT_SECRET` | Secret untuk menandatangani dan memverifikasi JWT |
| `GEMINI_API_KEY` | API key untuk mengakses Google Gemini |

Sesuaikan host, port, nama database, username, dan password PostgreSQL dengan konfigurasi lokal.

File `.env.example` hanya berisi contoh nama variabel. Buat file `.env` sendiri berdasarkan file tersebut dan isi kredensial lokal.

## Database dan Migration

Database menggunakan PostgreSQL dan dikelola melalui Prisma ORM.

Model utama pada `prisma/schema.prisma`:
- **User** — menyimpan data pengguna.
- **Category** — menyimpan kategori inventaris.
- **Product** — menyimpan data produk dan relasinya dengan kategori.

Migration yang tersedia pada project:
- `20261126051236_init`
- `20261224095203_add_user_model`
- `20261224172118_add_product_indexes`

Migration terakhir menambahkan index pada kolom `categoryId` dan `createdAt` di model Product untuk membantu kebutuhan query berdasarkan kategori dan waktu pembuatan data.

Untuk menerapkan migration pada database lokal:

```bash
npx prisma migrate dev
```

Untuk melihat database melalui Prisma Studio:

```bash
npx prisma studio
```

## Fitur Gemini AI

Fitur AI membantu pengguna menyiapkan draft informasi produk.

### Alur penggunaan

1. Pengguna masuk ke aplikasi.
2. Pengguna membuka form penambahan produk.
3. Pengguna memasukkan informasi atau deskripsi singkat produk untuk dijadikan konteks AI.
4. Frontend mengirim permintaan ke backend melalui `POST /ai/product-draft`.
5. Backend memvalidasi request dan memanggil Google Gemini menggunakan `GEMINI_API_KEY`.
6. Backend mengembalikan draft nama dan deskripsi produk.
7. Pengguna memeriksa dan dapat mengedit hasil draft.
8. Pengguna melengkapi data lain yang diperlukan, seperti SKU, kategori, harga, stok, dan batas minimum stok.
9. Produk baru disimpan setelah pengguna menekan aksi simpan pada form produk.

### Batasan dan kontrol pengguna

- AI hanya membantu menghasilkan draft nama dan deskripsi produk.
- AI tidak menyimpan produk secara langsung ke database.
- Pengguna tetap bertanggung jawab memeriksa dan mengonfirmasi data sebelum disimpan.
- API key Gemini disimpan pada environment backend, bukan ditulis di kode frontend.

## Pengujian

Pengujian backend menggunakan Vitest dan Supertest.

Perintah pengujian:

```bash
# Menjalankan unit test
npm test

# Menjalankan unit test dengan coverage
npm run test:cov

# Menjalankan E2E test
npm run test:e2e

# Menjalankan lint
npm run lint

# Build backend
npm run build
```

### Hasil pengujian Week 12

Berdasarkan hasil pengujian yang dijalankan pada project:

| Pengujian | Hasil |
|---|---:|
| Unit test | 37 passed |
| E2E test | 25 passed |
| Statements coverage | 80.72% |
| Lines coverage | 80.72% |
| Branches coverage | 72.72% |
| Functions coverage | 66.66% |

Hasil tersebut merupakan catatan hasil pengujian pada saat pengerjaan Week 12. Untuk memverifikasi ulang pada lingkungan lokal, jalankan kembali perintah pengujian di atas.

## Dokumentasi Tampilan

Simpan screenshot aplikasi pada folder `docs/screenshots/` di dalam repository. Gunakan nama file berikut agar gambar otomatis tampil pada bagian dokumentasi ini.

> **Catatan screenshot:** gambar belum disertakan karena perlu diambil langsung dari tampilan aplikasi yang dijalankan. Setelah screenshot disimpan dengan nama yang sesuai, gambar akan muncul di README GitHub.

### 1. Halaman login

![Tampilan halaman login](docs/screenshots/01-login.png)

### 2. Halaman utama / daftar produk

![Tampilan halaman utama dan daftar produk](docs/screenshots/02-daftar-produk.png)

### 3. Halaman atau form kategori

![Tampilan manajemen kategori](docs/screenshots/03-kategori.png)

### 4. Form tambah atau edit produk

![Tampilan form produk](docs/screenshots/04-form-produk.png)

### 5. Fitur generate draft menggunakan Gemini AI

![Tampilan fitur generate draft Gemini AI](docs/screenshots/05-gemini-generate.png)

### 6. Hasil draft nama dan deskripsi dari Gemini AI

![Tampilan hasil draft Gemini AI](docs/screenshots/06-hasil-draft-ai.png)

### 7. Produk setelah berhasil disimpan

![Tampilan produk setelah disimpan](docs/screenshots/07-produk-tersimpan.png)

## Keamanan

- Jangan mengunggah file `.env` ke repository.
- Jangan menuliskan `GEMINI_API_KEY`, password database, atau secret JWT pada source code maupun screenshot.
- Gunakan `.env.example` sebagai panduan nama variabel tanpa mengisi kredensial asli.
- Endpoint AI menggunakan autentikasi JWT.
- Periksa screenshot sebelum dimasukkan ke repository agar tidak menampilkan token, password, API key, atau informasi akun pribadi.

---

## Pengembangan

Project ini merupakan aplikasi inventaris web yang dikembangkan secara bertahap, dengan pengujian backend, pengelolaan database menggunakan Prisma, dan integrasi Google Gemini AI untuk membantu pembuatan draft data produk.
