<?php
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sistem Informasi Perpustakaan</title>
    <link rel="stylesheet" href="style.css">
    <link href='https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css' rel='stylesheet'>
</head>
<body>

    <header>
        <div class="logo">
            <i class='bx bxs-book-open'></i>
            <span><?php echo "Perpustakaan Digital"; ?></span>
        </div>
        <nav>
            <button class="action-button delete-button" onclick="logout()" id="logoutButton" style="display: none;">
                <i class='bx bx-log-out-circle'></i> Logout
            </button>
        </nav>
    </header>

    <main id="mainContent">

        <section id="loginScreen" class="content-section content-box">
            <h2><i class='bx bxs-lock-alt'></i> MASUK KE SISTEM PERPUSTAKAAN</h2>
            <p>Masukkan Username dan Password Anda.</p>
            <form id="loginForm" class="form-grid-2-col" style="max-width: 400px; margin: 20px auto; padding: 30px;">
                <input type="text" id="loginUsername" placeholder="Username (contoh: admin)" required class="col-span-2">
                <input type="password" id="loginPassword" placeholder="Password (contoh: 123)" required class="col-span-2">
                <button type="submit" class="submit-button col-span-2">Login</button>
            </form>
            <p id="loginMessage" style="color: #dc3545; text-align: center; font-weight: bold;"></p>
        </section>
        <section id="mainMenu" class="content-section" style="display: none;">
            <h1>Selamat Datang di Perpustakaan SMAN 10 Jakarta Selatan</h1>
            <p>Silakan pilih menu di bawah ini untuk memulai:</p>
            <div class="menu-grid">
                <div class="menu-item" onclick="showSection('pengunjungData')">
                    <i class='bx bxs-user-detail'></i>
                    <h3>Data Pengunjung</h3>
                </div>
                <div class="menu-item" onclick="showSection('bukuData')">
                    <i class='bx bxs-book'></i>
                    <h3>Data Buku</h3>
                </div>
                <div class="menu-item" onclick="showSection('transaksiPinjam')">
                    <i class='bx bxs-calendar-plus'></i>
                    <h3>Transaksi Peminjaman</h3>
                </div>
                <div class="menu-item" onclick="showSection('transaksiKembali')">
                    <i class='bx bxs-calendar-check'></i>
                    <h3>Transaksi Pengembalian</h3>
                </div>
                <div class="menu-item" onclick="showSection('transaksiLaporan')">
                    <i class='bx bxs-report'></i>
                    <h3>Laporan Transaksi</h3>
                </div>
            </div>
        </section>
        
        <section id="pengunjungData" class="content-section content-box" style="display: none;">
            <button class="back-button" onclick="goBack()">Kembali ke Menu Utama</button>
            <h2>DATA PENGUNJUNG PERPUSTAKAAN</h2>
            <form id="pengunjungForm" class="form-grid">
                <input type="hidden" id="pengunjungId">
                <input type="text" id="nis" placeholder="NIS" required>
                <input type="text" id="nama" placeholder="Nama Lengkap" required>
                <select id="kelas" required>
                    <option value="" disabled selected>Pilih Kelas</option>
                    <option value="X">X</option>
                    <option value="XI">XI</option>
                    <option value="XII">XII</option>
                </select>
                <button type="submit" class="submit-button" id="pengunjungSubmitButton">Tambah Pengunjung</button>
            </form>
            <input type="text" id="searchPengunjung" onkeyup="renderPengunjungTable(this.value)" placeholder="Cari Pengunjung (NIS/Nama/Kelas)">
            <div class="table-container">
                <table id="pengunjungTable">
                    </table>
            </div>
        </section>

        <section id="bukuData" class="content-section content-box" style="display: none;">
            <button class="back-button" onclick="goBack()">Kembali ke Menu Utama</button>
            <h2>DATA KOLEKSI BUKU</h2>
            <form id="bukuForm" class="form-grid">
                <input type="hidden" id="bukuId">
                <input type="text" id="bukuKode" placeholder="Kode Buku" required>
                <input type="text" id="bukuJudul" placeholder="Judul Buku" required>
                <input type="text" id="bukuPenulis" placeholder="Penulis" required>
                <input type="number" id="bukuStok" placeholder="Stok" required min="1">
                <button type="submit" class="submit-button" id="bukuSubmitButton">Tambah Buku</button>
            </form>
            <input type="text" id="searchBuku" onkeyup="renderBukuTable(this.value)" placeholder="Cari Buku (Kode/Judul/Penulis)">
            <div class="table-container">
                <table id="bukuTable">
                    </table>
            </div>
        </section>

        <section id="transaksiPinjam" class="content-section content-box" style="display: none;">
            <button class="back-button" onclick="goBack()">Kembali ke Menu Utama</button>
            <h2>TRANSAKSI PEMINJAMAN BUKU</h2>
            <form id="pinjamForm" class="form-grid-2-col">
                <input type="text" id="pinjamNis" placeholder="NIS Peminjam" required>
                <select id="pinjamBukuKode" required>
                    <option value="" disabled selected>Pilih Buku yang Tersedia</option>
                    </select>
                <input type="date" id="pinjamTgl" placeholder="Tanggal Peminjaman" required>
                <button type="submit" class="submit-button col-span-2">Proses Peminjaman</button>
            </form>
            
            <h3 style="margin-top: 30px;">Daftar Peminjaman Aktif</h3>
            <input type="text" id="searchPinjam" onkeyup="renderTransaksiPinjamTable(this.value)" placeholder="Cari Transaksi Aktif (NIS/Judul Buku)">
            <div class="table-container">
                <table id="pinjamTable">
                    </table>
            </div>
        </section>

        <section id="transaksiKembali" class="content-section content-box" style="display: none;">
            <button class="back-button" onclick="goBack()">Kembali ke Menu Utama</button>
            <h2>TRANSAKSI PENGEMBALIAN BUKU</h2>
            <form id="kembaliForm" class="form-grid-2-col">
                <input type="text" id="kembaliNis" placeholder="NIS Peminjam" required>
                <input type="date" id="kembaliTgl" required>
                <button type="button" class="search-button col-span-2" onclick="showActiveLoans()">Cari Peminjaman Aktif</button>
                <div id="activeLoansContainer" class="col-span-2">
                    </div>
                <button type="submit" class="submit-button col-span-2" id="kembaliSubmitButton" style="display: none;">Proses Pengembalian</button>
            </form>

            <h3 style="margin-top: 30px;">Riwayat Transaksi Pengembalian</h3>
            <input type="text" id="searchKembali" onkeyup="renderTransaksiKembaliTable(this.value)" placeholder="Cari Riwayat Pengembalian (NIS/Judul Buku)">
            <div class="table-container">
                <table id="kembaliTable">
                    </table>
            </div>
        </section>

        <section id="transaksiLaporan" class="content-section content-box" style="display: none;">
            <button class="back-button" onclick="goBack()">Kembali ke Menu Utama</button>
            
            <h2>LAPORAN TRANSAKSI PERPUSTAKAAN</h2>
            <p>Data Peminjaman Berdasarkan Periode Waktu</p>
            
            <div style="margin-bottom: 20px;">
                <label for="periodeLaporan" style="font-size: 1.1em; font-weight: bold; color: white;">Pilih Periode Laporan:</label>
                <select id="periodeLaporan" onchange="renderLaporanTransaksi()">
                    <option value="mingguan">Mingguan</option>
                    <option value="bulanan">Bulanan</option>
                    <option value="tahunan">Tahunan</option>
                    <option value="semua">Semua Transaksi</option>
                </select>
            </div>
            
            <div id="laporanContainer">
                </div>
        </section>
        
    </main>

    <footer>
        <p>&copy; 2025 Perpustakaan Digital. Dibuat oleh [SAOZAN AHMAD PUTRAYAWAN & KURNIAWAN PUTRA RAMADHAN]</p>
    </footer>

    <script src="script.js"></script>
</body>
</html>