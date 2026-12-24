# LAPORAN TUGAS PEKAN 13
## Integrasi Layanan Kecerdasan Buatan (AI) Berbasis API

### 1. Perancangan Arsitektur Fitur AI

Fitur AI yang dikembangkan pada aplikasi Inventaris Toko adalah **AI Product Assistant** menggunakan Google Gemini API.

**Diagram arsitektur:**

```text
+----------------------+
|   React Frontend     |
|                      |
| Input deskripsi      |
| produk               |
+----------+-----------+
           |
           | POST /ai/product-draft
           | JWT + prompt
           v
+----------------------+
|   NestJS Backend     |
|                      |
| AI Controller        |
| JWT Auth Guard       |
| DTO Validation       |
| AI Service           |
+----------+-----------+
           |
           | Gemini API Key
           | disimpan di .env
           v
+----------------------+
|   Google Gemini API  |
|                      |
| Generate nama dan    |
| deskripsi produk     |
+----------+-----------+
           |
           | JSON Response
           v
+----------------------+
|   NestJS Backend     |
|                      |
| Validasi output      |
| dan pengolahan data  |
+----------+-----------+
           |
           | JSON Response
           v
+----------------------+
|   React Frontend     |
|                      |
| Menampilkan draft    |
| untuk diedit user    |
+----------+-----------+
           |
           | Konfirmasi pengguna
           v
+----------------------+
|   Products API       |
|                      |
| Simpan ke PostgreSQL |
+----------------------+
```

**Trust Boundary dan keamanan:**

- Frontend tidak menyimpan atau mengakses API Key Gemini.
- API Key disimpan di file `.env` pada backend.
- Komunikasi frontend dan backend menggunakan endpoint yang dilindungi JWT Guard.
- Backend melakukan validasi input sebelum mengirimkan permintaan ke Gemini.
- Hasil AI diperiksa sebelum dikirim kembali ke frontend.

### 2. Implementasi Endpoint AI di Backend

Endpoint yang dibuat:

`POST /ai/product-draft`

Teknologi yang digunakan:
- NestJS sebagai backend.
- Google Gemini API sebagai penyedia layanan AI.
- Package `@google/genai` untuk komunikasi dengan Gemini.
- JWT Guard untuk autentikasi.
- DTO dan class-validator untuk validasi input.

Input yang dikirim pengguna berupa deskripsi bebas produk, misalnya:

`Keyboard mechanical RGB warna hitam untuk komputer`

Gemini menghasilkan output terstruktur berupa JSON:

```json
{
  "name": "Keyboard Mechanical RGB - Hitam",
  "description": "Keyboard mechanical untuk komputer dengan pencahayaan RGB dinamis dan balutan warna hitam yang elegan."
}
```

Backend memvalidasi bahwa field `name` dan `description` berupa string dan tidak kosong sebelum mengirimkan hasil kepada frontend.

### 3. Integrasi Frontend dengan Prinsip Human-in-the-Loop

Frontend React diintegrasikan dengan endpoint AI melalui fungsi `generateProductDraft`.

Alur penggunaan:
1. Pengguna memasukkan deskripsi produk.
2. Pengguna menekan tombol Generate dengan AI.
3. Backend mengirimkan permintaan ke Google Gemini.
4. Gemini menghasilkan nama dan deskripsi produk.
5. Hasil AI ditampilkan pada form sebagai draft.
6. Pengguna dapat mengedit hasil tersebut.
7. Pengguna melengkapi SKU, kategori, harga, dan stok.
8. Pengguna menekan tombol Tambah Produk untuk menyimpan data.

**Alasan menggunakan Human-in-the-Loop:**

Hasil AI tidak langsung disimpan ke database karena AI dapat menghasilkan informasi yang belum tentu sesuai dengan kondisi sebenarnya. Oleh karena itu, pengguna harus memeriksa dan mengonfirmasi hasil AI terlebih dahulu.

Harga dan stok tetap diisi secara manual agar tidak menggunakan perkiraan AI sebagai data inventaris sebenarnya.

### 4. Hasil Implementasi dan Pengujian

Pengujian yang telah dilakukan:

- Backend berhasil dijalankan tanpa error kompilasi.
- Endpoint AI berhasil menerima permintaan.
- Login dan autentikasi JWT berhasil.
- Google Gemini berhasil menghasilkan nama dan deskripsi produk.
- Frontend berhasil menampilkan hasil AI pada form.
- Pengguna berhasil mengedit dan melengkapi data produk.
- Produk berhasil disimpan ke database dan ditampilkan pada daftar produk.

### 5. Kesimpulan

Integrasi Google Gemini API pada aplikasi Inventaris Toko berhasil diterapkan. Fitur AI membantu pengguna membuat nama dan deskripsi produk secara otomatis berdasarkan teks bebas.

Penerapan prinsip Human-in-the-Loop memastikan pengguna tetap memiliki kendali untuk memeriksa, mengedit, dan mengonfirmasi data sebelum disimpan ke database.