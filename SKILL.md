---
name: skill-frontend
description: >-
  Panduan standar desain dan implementasi Frontend UI yang natural, berkarakter,
  dan bebas dari tampilan generik ("AI slop"). Gunakan skill ini setiap kali
  membuat, mendesain, atau memodifikasi halaman, komponen, form, popup/drawer,
  maupun tata letak UI di proyek mana pun.
---

# SKILL FRONTEND

Skill ini mengatur alur analisa, standar estetika, aturan komponen, dan quality gate untuk setiap pekerjaan frontend UI agar hasilnya terasa natural, konsisten dengan identitas proyek, dan tidak terlihat seperti template generik.

---

## 1. Fase Audit Source Code & Analisa Wajib (Sebelum Membuat atau Memodifikasi UI)

Sebelum menulis atau mengubah kode UI apa pun, **wajib** melakukan audit dan analisa terlebih dahulu:

1. **Audit Source Code Eksisting (`CSS`, `JS/TS`, Komponen & Konfigurasi)**:
   - Telusuri file styling (`CSS`, Tailwind config, CSS variables/tokens), script/logika (`JS`, `TS`, `JSX`, `TSX`), serta struktur komponen dan halaman yang ada.
   - Petakan **bagian mana saja yang perlu diubah, dipertahankan, atau direfaktor**, termasuk:
     - Pola "AI slop", warna template generik, atau penggunaan **Card** yang berlebihan (yang seharusnya dikombinasikan dengan **Table** dan **List**).
     - Form Tambah/Edit di **Admin** yang belum memakai **Side Drawer + toggle kanan**.
     - Pop-up **mobile** di portal/checkout yang belum memakai **Bento Grid**.
     - Kontrol form (`input`, `button`, `checkbox`, `radio`) yang masih default/template, animasi yang tidak selaras, atau ikon yang masih memakai emoji/gambar.
2. **Riset Brand & Design System (Wajib Jika Belum Ada Kombinasi Desain)**:
   - Jika proyek **belum memiliki kombinasi warna atau design system yang jelas** (masih kosong, baru mulai, atau masih memakai warna default/template), AI **wajib melakukan riset terlebih dahulu** sebelum memulai implementasi:
     - **Tipe Brand & Domain**: Tentukan karakter industri/produk (misalnya hospitality, SaaS B2B, fintech, e-commerce, edukasi, kreatif, dll.).
     - **Target Audiens & Tone Visual**: Tetapkan nuansa yang ingin dibangun (misalnya editorial-hangat, presisi-teknis, tenang-organik, tegas-modern, dll.).
     - **Kombinasi Warna Non-Template**: Riset dan tetapkan palet lengkap (primary, secondary, accent, surface/background, border, teks, dan status semantik) dengan kontras yang baik—**hindari warna template standar** agar UI menarik dan tidak membosankan.
     - **Tipografi, Bentuk & Motion**: Tentukan pasangan font, skala spasi/radius, serta gaya animasi yang sesuai dengan tipe brand tersebut.
3. **Tentukan Komponen & Rencana Perubahan**:
   - Tetapkan daftar komponen yang akan digunakan atau dimodifikasi (kombinasi Table, List, Card, Side Drawer, Bento Grid, Custom Form Controls) beserta tampilan akhirnya agar terasa **natural** dan konsisten sebelum mulai mengedit kode.

---

## 2. Prinsip Anti-AI-Slop & Komposisi Konten

Terinspirasi dari standar **AntiSlopUI** dan **Hallmark**, hindari pola UI generik yang terasa seperti buatan AI:

- **Hindari pola template klise**: Jangan mengandalkan gradien mencolok generik, grid 3-card seragam di setiap section, label eyebrow uppercase berulang, atau efek dekoratif berlebihan yang tidak fungsional.
- **DILARANG memakai ikon/tanda klise "AI Sparkles"**: Jangan menggunakan ikon bintang 4-sudut / kilau (`Sparkles`, `Wand2`, atau simbol kilau serupa)—baik sebagai ikon fitur, badge, tombol, maupun di dalam lingkaran berbingkai (seperti pola `01 + Sparkles`)—karena sangat identik dengan UI buatan AI (*AI slop*). Gunakan ikon yang spesifik dan bermakna sesuai konteks fitur (misalnya `Calendar`, `ShieldCheck`, `BedDouble`, `CreditCard`, `CheckCircle2`).
- **Pastikan tidak terlalu banyak Card**: Jangan membungkus semua konten ke dalam Card. Gunakan **kombinasi Table, List, dan Card** sesuai karakter data:
  - **Table**: untuk data terstruktur, perbandingan, jadwal, atau manajemen data.
  - **List**: untuk daftar ringkas, item navigasi, aktivitas, atau detail berurutan.
  - **Card**: hanya untuk elemen yang memang membutuhkan penekanan visual khusus.

---

## 3. Aturan Pop-up, Drawer & Tata Letak Responsif

### A. Halaman Admin — Side Drawer dengan Toggle Ukuran
- Pop-up pada **halaman Admin** yang menampilkan **form Tambah dan Edit** **WAJIB menggunakan Side Drawer** (bukan modal tengah generik).
- **Side Drawer pop-up hanya digunakan untuk halaman Admin** (khusus form Tambah dan Edit).
- Side Drawer harus dilengkapi **tombol toggle di sebelah kanan** yang berfungsi untuk **memperbesar atau memperkecil ukuran pop-up/drawer** sesuai kebutuhan pengisian form.

### B. Halaman Portal, Checkout & Publik (Mobile) — Bento Grid
- Untuk pop-up pada tampilan **mobile** di halaman portal, checkout, dan halaman non-admin lainnya, gunakan tata letak **Bento Grid** yang rapi, ringkas, dan nyaman dioperasikan di layar kecil.

---

## 4. Custom Komponen, Animasi & Ikonografi

### Custom Form & Action Controls
- Buat dan gunakan **custom Input, Textarea, Date Picker, Select / Option Dropdown, Button, Checkbox, Radio Button, dan seluruh field form lainnya** yang mengikuti gaya desain di dalam proyek yang sedang dikerjakan.
- **DILARANG menggunakan tampilan bawaan browser** yang kaku pada kontrol interaktif (seperti `<select>`/`<option>` dropdown standar OS, `<input type="date">` native popup, checkbox/radio bawaan browser, atau input/button polos). Bangun komponen UI custom (misalnya custom calendar popover untuk tanggal, custom dropdown menu untuk select/option, custom stepper/input untuk angka) yang menyatu penuh dengan palet, tipografi, border, dan animasi proyek.

### Animasi
- Gunakan **animasi yang mengikuti gaya desain dan kurva transisi proyek** (halus, konsisten, dan mendukung kejelasan interaksi—bukan animasi berlebihan yang mengganggu).

### Ikonografi (Tanpa Emoji, Gambar & Ikon Klise AI)
- **DILARANG menggunakan ikon dalam bentuk emoji maupun gambar raster**.
- **DILARANG menggunakan ikon klise AI** seperti `Sparkles` (bintang 4-sudut/kilau) atau `Wand2` untuk mewakili fitur/kualitas umum. Pilih ikon yang benar-benar merepresentasikan fungsi atau objek nyatanya.
- Gunakan ikon vektor dari **Lucide React** (`lucide-react`) atau icon library vektor lain yang bebas dan konsisten dengan desain proyek.

---

## 5. Quality Gate Sebelum Selesai

Sebelum menganggap perubahan UI selesai, pastikan seluruh poin berikut terpenuhi:

- [ ] Sudah mengaudit source code (`CSS`, `JS/TS`, komponen) untuk memetakan bagian yang perlu diubah sebelum coding.
- [ ] Jika proyek belum punya kombinasi desain, sudah meriset **tipe brand, audiens, palet warna non-template, tipografi, dan gaya motion** terlebih dahulu.
- [ ] Sudah menentukan daftar komponen dan tampilan akhir sebelum implementasi.
- [ ] UI terasa natural, tidak seperti AI slop, dan tidak dipenuhi terlalu banyak Card (sudah mengombinasikan **Table**, **List**, dan **Card**).
- [ ] **Side Drawer + toggle di sebelah kanan (perbesar/perkecil)** hanya digunakan di halaman **Admin** untuk form Tambah dan Edit.
- [ ] Pop-up **mobile** di halaman **portal, checkout, dll.** menggunakan tata letak **Bento Grid**.
- [ ] **Seluruh field form** (**Input, Textarea, Date Picker, Select/Option, Button, Checkbox, dan Radio Button**) sudah dibuat secara custom mengikuti desain proyek (tidak memakai popup/dropdown bawaan browser).
- [ ] Animasi konsisten dengan desain proyek.
- [ ] Tidak ada ikon berbentuk emoji, gambar, maupun ikon klise AI (`Sparkles` / bintang 4-sudut / `Wand2`); semua ikon menggunakan **Lucide React** yang spesifik sesuai konteks.
- [ ] Jalankan lint/build proyek untuk memastikan tidak ada error.

---

## Referensi
- AntiSlopUI: `https://github.com/Vanszs/AntiSlopUI.git`
- Hallmark: `https://github.com/Nutlope/hallmark.git`
