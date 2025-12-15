// =========================================================================
// DATA DUMMY (Pengganti Database Lokal) - FINAL VERSION
// =========================================================================

// Data Buku
let daftarBuku = JSON.parse(localStorage.getItem('daftarBuku')) || [
    { id: 1, kode: 'BK001', judul: 'Laskar Pelangi', penulis: 'Andrea Hirata', stok: 5, totalStok: 5 },
    { id: 2, kode: 'BK002', judul: 'Bumi Manusia', penulis: 'Pramoedya Ananta Toer', stok: 3, totalStok: 3 },
    { id: 3, kode: 'BK003', judul: "Harry Potter and the Sorcerer's Stone", penulis: 'J.K. Rowling', stok: 8, totalStok: 8 },
    { id: 4, kode: 'BK004', judul: 'Filosofi Teras', penulis: 'Henry Manampiring', stok: 10, totalStok: 10 },
];

// Data Pengunjung (siswa/peminjam) - Menyimpan Pengunjung Aktif dan Riwayat Pinjam/Kembali
let daftarPengunjung = JSON.parse(localStorage.getItem('daftarPengunjung')) || [
    // Data Pengunjung Murni (status: 'Aktif')
    { id: 201, nis: '2023007', nama: 'Eko', kelas: 'X', bukuKode: '', bukuJudul: '', tglPinjam: '', tglKembali: '', denda: '0', status: 'Aktif' },
];

// Inisialisasi ID berikutnya (Fix bug reduce jika array kosong: error 1)
let nextPengunjungId = daftarPengunjung.reduce((max, p) => Math.max(max, p.id), 201) + 1;
let nextBukuId = daftarBuku.reduce((max, b) => Math.max(max, b.id), 1) + 1;

// =========================================================================
// FUNGSI UMUM (Navigation & Data Persistence)
// =========================================================================

function formatRupiah(number) {
    // Memastikan input adalah angka, jika null/undefined/string kosong, anggap 0
    const value = parseInt(number) || 0; 
    return `Rp. ${value.toLocaleString('id-ID')}`;
}

function saveToLocalStorage() {
    localStorage.setItem('daftarBuku', JSON.stringify(daftarBuku));
    localStorage.setItem('daftarPengunjung', JSON.stringify(daftarPengunjung));
}

function showSection(sectionId) {
    // KICKBACK GUARD: Jika mencoba mengakses section non-login tanpa login
    if (sectionId !== 'loginScreen' && localStorage.getItem('isLoggedIn') !== 'true') {
        alert('Anda harus login terlebih dahulu.');
        sectionId = 'loginScreen';
    }
    
    // Sembunyikan semua section
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });

    // Tampilkan section yang diminta
    document.getElementById(sectionId).style.display = 'block';

    // Refresh data/tabel ketika masuk ke section tertentu
    if (sectionId === 'pengunjungData') {
        renderPengunjungTable();
    } else if (sectionId === 'bukuData') {
        renderBukuTable();
    } else if (sectionId === 'transaksiPinjam') {
        renderBookDropdown();
        renderTransaksiPinjamTable();
    } else if (sectionId === 'transaksiKembali') {
        renderTransaksiKembaliTable();
        document.getElementById('kembaliForm').reset();
        document.getElementById('activeLoansContainer').innerHTML = '';
        document.getElementById('kembaliSubmitButton').style.display = 'none';
    } else if (sectionId === 'transaksiLaporan') {
        // Set default ke mingguan saat masuk
        document.getElementById('periodeLaporan').value = 'mingguan';
        renderLaporanTransaksi(); 
    }
}

function goBack() {
    showSection('mainMenu');
}

// =========================================================================
// FITUR LOGIN & LOGOUT
// =========================================================================

const VALID_USERNAME = 'admin'; 
const VALID_PASSWORD = '123';

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const message = document.getElementById('loginMessage');
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');

    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
        localStorage.setItem('isLoggedIn', 'true');
        message.textContent = '';
        document.getElementById('loginForm').reset();
        showSection('mainMenu'); 
        header.style.display = 'flex';
        footer.style.display = 'block';
        document.getElementById('logoutButton').style.display = 'block';
    } else {
        message.textContent = 'Username atau Password salah. Silakan coba lagi.';
        localStorage.setItem('isLoggedIn', 'false');
    }
});

function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');

    if (isLoggedIn) {
        showSection('mainMenu');
        header.style.display = 'flex';
        footer.style.display = 'block';
        document.getElementById('logoutButton').style.display = 'block';
    } else {
        showSection('loginScreen');
        header.style.display = 'none';
        footer.style.display = 'none';
        document.getElementById('logoutButton').style.display = 'none';
    }
}

function logout() {
    if (confirm('Apakah Anda yakin ingin keluar dari sistem?')) {
        localStorage.setItem('isLoggedIn', 'false');
        checkLoginStatus(); 
    }
}

// =========================================================================
// FITUR RESET DATA APLIKASI
// =========================================================================

function resetApplicationData() {
    if (confirm("PERINGATAN! Tindakan ini akan menghapus SEMUA data Pengunjung, Buku, dan Transaksi yang tersimpan di browser Anda (Local Storage). Apakah Anda yakin ingin mereset data?")) {
        
        // Hapus semua data dari Local Storage
        localStorage.removeItem('daftarBuku');
        localStorage.removeItem('daftarPengunjung');
        localStorage.removeItem('isLoggedIn'); 

        // Muat ulang halaman untuk memicu data dummy dimuat kembali
        alert('Data aplikasi berhasil direset. Halaman akan dimuat ulang. MOHON LAKUKAN HARD RELOAD (Ctrl+Shift+R) setelah ini.');
        window.location.reload();
    }
}


// =========================================================================
// CRUD PENGUNJUNG
// =========================================================================

document.getElementById('pengunjungForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('pengunjungId').value;
    const nis = document.getElementById('nis').value;
    const nama = document.getElementById('nama').value;
    const kelas = document.getElementById('kelas').value;

    if (id) {
        // EDIT
        const index = daftarPengunjung.findIndex(p => p.id == id && p.status === 'Aktif');
        if (index !== -1) {
            daftarPengunjung[index].nis = nis;
            daftarPengunjung[index].nama = nama;
            daftarPengunjung[index].kelas = kelas;
            alert('Data Pengunjung berhasil diupdate!');
        }
    } else {
        // TAMBAH
        // Cek NIS Duplikat di data pengunjung murni
        if (daftarPengunjung.some(p => p.nis === nis && p.status === 'Aktif')) {
             alert('NIS sudah terdaftar sebagai Pengunjung Aktif!');
             return;
        }

        const newPengunjung = { 
            id: nextPengunjungId++, 
            nis, 
            nama, 
            kelas,
            bukuKode: '', 
            bukuJudul: '',
            tglPinjam: '',
            tglKembali: '',
            denda: '0',
            status: 'Aktif' // Status Aktif untuk pengunjung murni
        };
        daftarPengunjung.push(newPengunjung);
        alert('Pengunjung baru berhasil ditambahkan!');
    }

    saveToLocalStorage();
    renderPengunjungTable();
    document.getElementById('pengunjungForm').reset();
    document.getElementById('pengunjungId').value = '';
    document.getElementById('pengunjungSubmitButton').textContent = 'Tambah Pengunjung';
});

function editPengunjung(id) {
    // Hanya edit data pengunjung dengan status 'Aktif' (data pengunjung murni)
    const pengunjung = daftarPengunjung.find(p => p.id == id && p.status === 'Aktif');
    if (pengunjung) {
        document.getElementById('pengunjungId').value = pengunjung.id;
        document.getElementById('nis').value = pengunjung.nis;
        document.getElementById('nama').value = pengunjung.nama;
        document.getElementById('kelas').value = pengunjung.kelas;
        document.getElementById('pengunjungSubmitButton').textContent = 'Update Pengunjung';
    }
}

function deletePengunjung(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data pengunjung ini?')) {
        // Cek apakah pengunjung ini memiliki pinjaman aktif
        if (daftarPengunjung.some(p => p.nis === daftarPengunjung.find(p => p.id === id && p.status === 'Aktif')?.nis && p.status === 'Pinjam')) {
            alert('Pengunjung ini masih memiliki pinjaman aktif dan tidak dapat dihapus!');
            return;
        }

        // Filter out the active visitor entry
        daftarPengunjung = daftarPengunjung.filter(p => !(p.id == id && p.status === 'Aktif'));
        
        // Catatan: Riwayat transaksi (status Pinjam/Kembali) tetap disimpan
        
        saveToLocalStorage();
        renderPengunjungTable();
        alert('Data Pengunjung berhasil dihapus!');
    }
}

function renderPengunjungTable(searchTerm = '') {
    const tableBody = document.getElementById('pengunjungTable');
    let html = `
        <tr>
            <th>ID</th>
            <th>NIS</th>
            <th>Nama</th>
            <th>Kelas</th>
            <th>Aksi</th>
        </tr>
    `;

    // Filter hanya data pengunjung murni (status 'Aktif')
    const filteredData = daftarPengunjung.filter(p => 
        p.status === 'Aktif' && 
        (searchTerm === '' ||
        p.nis.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.kelas.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    filteredData.forEach(p => {
        html += `
            <tr>
                <td>${p.id}</td>
                <td>${p.nis}</td>
                <td>${p.nama}</td>
                <td>${p.kelas}</td>
                <td>
                    <button class="action-button edit-button" onclick="editPengunjung(${p.id})">Edit</button>
                    <button class="action-button delete-button" onclick="deletePengunjung(${p.id})">Hapus</button>
                </td>
            </tr>
        `;
    });
    
    // Tampilkan pesan jika tidak ada data
    if (filteredData.length === 0) {
        html += `<tr><td colspan="5" style="text-align: center;">Tidak ada data pengunjung yang ditemukan.</td></tr>`;
    }

    tableBody.innerHTML = html;
}

// =========================================================================
// CRUD BUKU
// =========================================================================

document.getElementById('bukuForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('bukuId').value;
    const kode = document.getElementById('bukuKode').value.toUpperCase();
    const judul = document.getElementById('bukuJudul').value;
    const penulis = document.getElementById('bukuPenulis').value;
    const stok = parseInt(document.getElementById('bukuStok').value);

    if (id) {
        // EDIT
        const index = daftarBuku.findIndex(b => b.id == id);
        if (index !== -1) {
            // Cek jika stok yang diedit lebih kecil dari jumlah yang sedang dipinjam
            const currentStock = daftarBuku[index].totalStok;
            const booksOnLoan = currentStock - daftarBuku[index].stok;
            if (stok < booksOnLoan) {
                alert(`Gagal! Terdapat ${booksOnLoan} buku sedang dipinjam. Total stok tidak boleh kurang dari ${booksOnLoan}.`);
                return;
            }
            
            daftarBuku[index].kode = kode;
            daftarBuku[index].judul = judul;
            daftarBuku[index].penulis = penulis;
            // Update stok tersedia = total stok baru - buku yang sedang dipinjam
            daftarBuku[index].stok = stok - booksOnLoan; 
            daftarBuku[index].totalStok = stok; 
            alert('Data Buku berhasil diupdate!');
        }
    } else {
        // TAMBAH
        if (daftarBuku.some(b => b.kode === kode)) {
            alert('Kode Buku sudah ada!');
            return;
        }
        
        const newBuku = { 
            id: nextBukuId++, 
            kode, 
            judul, 
            penulis, 
            stok,
            totalStok: stok 
        };
        daftarBuku.push(newBuku);
        alert('Buku baru berhasil ditambahkan!');
    }

    saveToLocalStorage();
    renderBukuTable();
    document.getElementById('bukuForm').reset();
    document.getElementById('bukuId').value = '';
    document.getElementById('bukuSubmitButton').textContent = 'Tambah Buku';
});

function editBuku(id) {
    const buku = daftarBuku.find(b => b.id == id);
    if (buku) {
        document.getElementById('bukuId').value = buku.id;
        document.getElementById('bukuKode').value = buku.kode;
        document.getElementById('bukuJudul').value = buku.judul;
        document.getElementById('bukuPenulis').value = buku.penulis;
        document.getElementById('bukuStok').value = buku.totalStok; // Tampilkan totalStok untuk diedit
        document.getElementById('bukuSubmitButton').textContent = 'Update Buku';
    }
}

function deleteBuku(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data buku ini?')) {
        const buku = daftarBuku.find(b => b.id === id);
        if (buku && buku.stok < buku.totalStok) {
            alert('Buku ini sedang dipinjam dan tidak dapat dihapus!');
            return;
        }

        // Hapus data buku dari daftarBuku
        daftarBuku = daftarBuku.filter(b => b.id != id);
        
        // Hapus juga riwayat transaksi yang terkait dengan buku ini (Opsional, untuk konsistensi data)
        const kodeBukuDihapus = buku.kode;
        daftarPengunjung = daftarPengunjung.filter(p => !(p.bukuKode === kodeBukuDihapus && p.status !== 'Aktif'));
        
        saveToLocalStorage();
        renderBukuTable();
        alert('Data Buku berhasil dihapus!');
    }
}

function renderBukuTable(searchTerm = '') {
    const tableBody = document.getElementById('bukuTable');
    let html = `
        <tr>
            <th>ID</th>
            <th>Kode</th>
            <th>Judul</th>
            <th>Penulis</th>
            <th>Stok Tersedia</th>
            <th>Total Stok</th>
            <th>Aksi</th>
        </tr>
    `;

    const filteredData = daftarBuku.filter(b => 
        searchTerm === '' ||
        b.kode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.penulis.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filteredData.forEach(b => {
        const stokColor = b.stok > 0 ? 'green' : 'red';
        html += `
            <tr>
                <td>${b.id}</td>
                <td>${b.kode}</td>
                <td>${b.judul}</td>
                <td>${b.penulis}</td>
                <td style="color: ${stokColor}; font-weight: bold;">${b.stok}</td>
                <td>${b.totalStok}</td>
                <td>
                    <button class="action-button edit-button" onclick="editBuku(${b.id})">Edit</button>
                    <button class="action-button delete-button" onclick="deleteBuku(${b.id})">Hapus</button>
                </td>
            </tr>
        `;
    });
    
    // Tampilkan pesan jika tidak ada data
    if (filteredData.length === 0) {
        html += `<tr><td colspan="7" style="text-align: center;">Tidak ada data buku yang ditemukan.</td></tr>`;
    }
    
    tableBody.innerHTML = html;
}

function renderBookDropdown() {
    const select = document.getElementById('pinjamBukuKode');
    select.innerHTML = '<option value="" disabled selected>Pilih Buku yang Tersedia</option>';
    
    // Hanya tampilkan buku dengan stok > 0
    daftarBuku.filter(b => b.stok > 0).forEach(b => {
        select.innerHTML += `<option value="${b.kode}">${b.judul} (${b.stok} tersedia)</option>`;
    });
}

// =========================================================================
// TRANSAKSI PEMINJAMAN
// =========================================================================

document.getElementById('pinjamForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const nis = document.getElementById('pinjamNis').value;
    const bukuKode = document.getElementById('pinjamBukuKode').value;
    const tglPinjam = document.getElementById('pinjamTgl').value;
    
    if (!nis || !bukuKode || !tglPinjam) {
        alert('Semua field harus diisi.');
        return;
    }

    // Cek apakah NIS terdaftar sebagai Pengunjung Aktif
    const pengunjungDetail = daftarPengunjung.find(p => p.nis === nis && p.status === 'Aktif');

    if (!pengunjungDetail) {
        alert('NIS tidak ditemukan di data pengunjung aktif. Silakan daftarkan NIS terlebih dahulu.');
        return;
    }
    
    // Cek apakah sudah ada transaksi aktif dengan NIS yang sama
    const hasActiveLoan = daftarPengunjung.some(p => p.nis === nis && p.status === 'Pinjam');
    if (hasActiveLoan) {
        alert('Pengunjung ini masih memiliki pinjaman aktif. Selesaikan dulu pengembaliannya.');
        return;
    }

    const buku = daftarBuku.find(b => b.kode === bukuKode);

    if (!buku || buku.stok <= 0) {
        alert('Buku tidak tersedia atau stok habis.');
        return;
    }
    
    // Buat data transaksi baru (ini adalah riwayat transaksi dengan status 'Pinjam')
    const newPeminjaman = { 
        id: nextPengunjungId++, // ID unik untuk setiap transaksi
        nis: pengunjungDetail.nis, 
        nama: pengunjungDetail.nama, 
        kelas: pengunjungDetail.kelas,
        bukuKode: buku.kode, 
        bukuJudul: buku.judul,
        tglPinjam: tglPinjam,
        tglKembali: '',
        denda: '0',
        status: 'Pinjam'
    };
    daftarPengunjung.push(newPeminjaman);

    // Kurangi stok buku
    buku.stok--;

    saveToLocalStorage();
    renderTransaksiPinjamTable();
    renderBookDropdown(); // Update dropdown
    document.getElementById('pinjamForm').reset();
    alert(`Peminjaman buku "${buku.judul}" oleh ${pengunjungDetail.nama} berhasil.`);
});

/**
 * FUNGSI: Menghapus transaksi pinjam aktif secara permanen.
 */
function deleteActiveTransaction(id) {
    if (confirm('PERINGATAN! Transaksi ini akan dihapus permanen dari sistem dan stok buku akan dikembalikan. Lanjutkan?')) {
        
        // Cari dan simpan detail transaksi yang akan dihapus
        const index = daftarPengunjung.findIndex(p => p.id == id && p.status === 'Pinjam');

        if (index !== -1) {
            const bukuKode = daftarPengunjung[index].bukuKode;
            
            // Hapus transaksi dari array
            daftarPengunjung.splice(index, 1);
            
            // Kembalikan stok buku
            const buku = daftarBuku.find(b => b.kode === bukuKode);
            if (buku) {
                buku.stok++;
            }
            
            saveToLocalStorage();
            renderTransaksiPinjamTable();
            renderBookDropdown(); 
            alert('Transaksi peminjaman berhasil dihapus dan stok buku telah dikembalikan.');
        } else {
            alert('Transaksi tidak ditemukan.');
        }
    }
}


function renderTransaksiPinjamTable(searchTerm = '') {
    const tableBody = document.getElementById('pinjamTable');
    let html = `
        <tr>
            <th>ID Trx</th>
            <th>NIS</th>
            <th>Nama</th>
            <th>Kelas</th>
            <th>Buku</th>
            <th>Tgl Pinjam</th>
            <th>Aksi</th>
        </tr>
    `;

    // Filter hanya transaksi dengan status 'Pinjam'
    const filteredData = daftarPengunjung.filter(p => 
        p.status === 'Pinjam' && 
        (searchTerm === '' ||
        p.nis.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.bukuJudul && p.bukuJudul.toLowerCase().includes(searchTerm.toLowerCase())))
    );

    filteredData.forEach(p => {
        html += `
            <tr>
                <td>${p.id}</td>
                <td>${p.nis}</td>
                <td>${p.nama}</td>
                <td>${p.kelas}</td>
                <td>${p.bukuJudul || p.bukuKode}</td>
                <td>${p.tglPinjam}</td>
                <td>
                    <button class="action-button primary-button" onclick="prefillPengembalian('${p.nis}')">Kembalikan</button>
                    <button class="action-button delete-button" onclick="deleteActiveTransaction(${p.id})">Hapus</button>
                </td>
            </tr>
        `;
    });
    
    if (filteredData.length === 0) {
        html += `<tr><td colspan="7" style="text-align: center;">Tidak ada peminjaman aktif saat ini.</td></tr>`;
    }

    tableBody.innerHTML = html;
}

function prefillPengembalian(nis) {
    showSection('transaksiKembali');
    document.getElementById('kembaliNis').value = nis;
    
    // Set tanggal kembali default ke hari ini
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('kembaliTgl').value = today;
    
    showActiveLoans();
}

// =========================================================================
// TRANSAKSI PENGEMBALIAN
// =========================================================================

function showActiveLoans() {
    const nis = document.getElementById('kembaliNis').value;
    const tglKembaliStr = document.getElementById('kembaliTgl').value;
    const loansContainer = document.getElementById('activeLoansContainer');
    loansContainer.innerHTML = '';
    document.getElementById('kembaliSubmitButton').style.display = 'none';

    if (!tglKembaliStr) {
        loansContainer.innerHTML = '<p style="color: red;">Isi Tanggal Pengembalian terlebih dahulu.</p>';
        return;
    }
    
    const tglKembali = new Date(tglKembaliStr);
    tglKembali.setHours(0, 0, 0, 0);

    const activeLoans = daftarPengunjung.filter(p => p.nis === nis && p.status === 'Pinjam');

    if (activeLoans.length === 0) {
        loansContainer.innerHTML = '<p style="color: red;">Tidak ada peminjaman aktif untuk NIS ini.</p>';
        return;
    }

    let html = '<h3>Pilih Buku yang Dikembalikan:</h3><form id="activeLoansForm">';
    
    activeLoans.forEach(p => {
        // Hitung denda
        const tglPinjam = new Date(p.tglPinjam);
        tglPinjam.setHours(0, 0, 0, 0);

        const diffTime = tglKembali.getTime() - tglPinjam.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        const maxPinjamHari = 7;
        const dendaPerHari = 2000;
        let denda = 0;

        if (diffDays > maxPinjamHari) {
            const hariTerlambat = diffDays - maxPinjamHari;
            denda = hariTerlambat * dendaPerHari;
        }
        
        // Cek jika tanggal kembali lebih awal dari tanggal pinjam (denda 0)
        if (diffTime <= 0) {
            denda = 0; 
        }

        html += `
            <div class="loan-item">
                <input type="checkbox" id="loan-${p.id}" name="loanId" value="${p.id}" data-denda="${denda}">
                <label for="loan-${p.id}">
                    <strong>${p.bukuJudul}</strong> (Pinjam: ${p.tglPinjam}) 
                    <span style="color: ${denda > 0 ? '#dc3545' : 'green'}; font-weight: bold;">
                        ${denda > 0 ? `(Denda: ${formatRupiah(denda)})` : '(Tidak ada Denda)'}
                    </span>
                </label>
            </div>
        `;
    });
    
    html += '</form>';
    loansContainer.innerHTML = html;
    document.getElementById('kembaliSubmitButton').style.display = 'block';
}

document.getElementById('kembaliForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const tglKembali = document.getElementById('kembaliTgl').value;
    const selectedLoans = Array.from(document.querySelectorAll('#activeLoansContainer input[name="loanId"]:checked'));

    if (selectedLoans.length === 0) {
        alert('Pilih minimal satu buku yang akan dikembalikan.');
        return;
    }
    
    if (!tglKembali) {
        alert('Tanggal Pengembalian harus diisi.');
        return;
    }
    
    let totalDendaDibayar = 0;

    selectedLoans.forEach(checkbox => {
        const id = parseInt(checkbox.value);
        const denda = checkbox.dataset.denda;
        const index = daftarPengunjung.findIndex(p => p.id === id);

        if (index !== -1) {
            const transaksi = daftarPengunjung[index];
            const bukuKode = transaksi.bukuKode;
            
            // Update status transaksi
            transaksi.status = 'Kembali';
            transaksi.tglKembali = tglKembali;
            transaksi.denda = denda;

            totalDendaDibayar += parseInt(denda);

            // Kembalikan stok buku
            const buku = daftarBuku.find(b => b.kode === bukuKode);
            if (buku) {
                buku.stok++;
            }
        }
    });

    saveToLocalStorage();
    renderTransaksiPinjamTable(); // Refresh tabel aktif
    renderTransaksiKembaliTable(); // Refresh riwayat
    renderBookDropdown(); // Refresh dropdown buku
    document.getElementById('kembaliForm').reset();
    document.getElementById('activeLoansContainer').innerHTML = '';
    document.getElementById('kembaliSubmitButton').style.display = 'none';
    alert(`Pengembalian buku berhasil diproses! Total Denda: ${formatRupiah(totalDendaDibayar)}`);
});

/**
 * FUNGSI: Menghapus transaksi riwayat 'Kembali' secara permanen.
 */
function deleteRiwayatTransaction(id) {
    if (confirm('PERINGATAN! Transaksi riwayat ini akan dihapus permanen dari sistem. Stok buku TIDAK dikembalikan karena sudah diasumsikan dikembalikan saat transaksi selesai. Lanjutkan?')) {
        
        // Cari dan simpan detail transaksi yang akan dihapus
        const index = daftarPengunjung.findIndex(p => p.id == id && p.status === 'Kembali');

        if (index !== -1) {
            // Hapus transaksi dari array
            daftarPengunjung.splice(index, 1);
            
            // NOTE: Stok buku TIDAK dikembalikan lagi, karena sudah dikembalikan saat status 'Kembali' dibuat.
            
            saveToLocalStorage();
            renderTransaksiKembaliTable();
            alert('Transaksi riwayat berhasil dihapus.');
        } else {
            alert('Transaksi riwayat tidak ditemukan.');
        }
    }
}


function renderTransaksiKembaliTable(searchTerm = '') {
    const tableBody = document.getElementById('kembaliTable');
    let html = `
        <tr>
            <th>ID Trx</th>
            <th>NIS</th>
            <th>Nama</th>
            <th>Buku</th>
            <th>Tgl Pinjam</th>
            <th>Tgl Kembali</th>
            <th>Denda</th>
            <th>Aksi</th>
        </tr>
    `;

    // Filter hanya transaksi dengan status 'Kembali'
    const filteredData = daftarPengunjung.filter(p => 
        p.status === 'Kembali' && 
        (searchTerm === '' ||
        p.nis.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.bukuJudul && p.bukuJudul.toLowerCase().includes(searchTerm.toLowerCase())))
    );

    // Sortir berdasarkan tanggal kembali terbaru
    filteredData.sort((a, b) => new Date(b.tglKembali) - new Date(a.tglKembali));

    filteredData.forEach(p => {
        const dendaValue = parseInt(p.denda) || 0;
        html += `
            <tr>
                <td>${p.id}</td>
                <td>${p.nis}</td>
                <td>${p.nama}</td>
                <td>${p.bukuJudul || p.bukuKode}</td>
                <td>${p.tglPinjam}</td>
                <td>${p.tglKembali}</td>
                <td style="color: ${dendaValue > 0 ? '#dc3545' : 'inherit'}; font-weight: bold;">${formatRupiah(dendaValue)}</td>
                <td>
                    <button class="action-button delete-button" onclick="deleteRiwayatTransaction(${p.id})">Hapus Riwayat</button>
                </td>
            </tr>
        `;
    });
    
    if (filteredData.length === 0) {
        html += `<tr><td colspan="8" style="text-align: center;">Belum ada riwayat pengembalian.</td></tr>`;
    }

    tableBody.innerHTML = html;
}

// =========================================================================
// LAPORAN TRANSAKSI (LOGIKA FILTER FINAL & SIMPLIFIED)
// =========================================================================

function renderLaporanTransaksi() {
    const laporanContainer = document.getElementById('laporanContainer');
    const selectElement = document.getElementById('periodeLaporan');
    
    if (!laporanContainer || !selectElement) return;

    const selectedPeriod = selectElement.value;
    laporanContainer.innerHTML = '';
    
    // --- 1. Tentukan Batas Waktu ---
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    
    let startTime;
    let periodName = '';
    let startDisplayDate = '';

    if (selectedPeriod === 'mingguan') {
        // Minggu dimulai dari hari Minggu (0)
        startTime = new Date(today);
        // Mundur ke Hari Minggu terdekat
        startTime.setDate(today.getDate() - today.getDay()); 
        startTime.setHours(0, 0, 0, 0);
        periodName = 'Mingguan';
        startDisplayDate = startTime.toLocaleDateString('id-ID');
    } else if (selectedPeriod === 'bulanan') {
        startTime = new Date(today.getFullYear(), today.getMonth(), 1);
        periodName = 'Bulanan';
        startDisplayDate = startTime.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    } else if (selectedPeriod === 'tahunan') {
        startTime = new Date(today.getFullYear(), 0, 1);
        periodName = 'Tahunan';
        startDisplayDate = startTime.toLocaleDateString('id-ID', { year: 'numeric' });
    } else { // 'semua'
        startTime = new Date(0); 
        periodName = 'Semua Transaksi';
    }

    // Konversi startTime ke milidetik untuk perbandingan
    const startTimestamp = startTime.getTime();
    
    // --- 2. Proses Filter Transaksi ---
    const allTransactions = daftarPengunjung.filter(p => p.bukuKode); 

    const filteredTransactions = allTransactions.filter(p => {
        let dateToCheck;
        
        // Prioritas Cek:
        if (p.status === 'Kembali' && p.tglKembali) {
            // Jika sudah kembali (riwayat), cek TGL KEMBALI
            dateToCheck = new Date(p.tglKembali);
        } else if (p.status === 'Pinjam' && p.tglPinjam) {
            // Jika masih pinjam (aktif), cek TGL PINJAM
            dateToCheck = new Date(p.tglPinjam);
        } else {
            return false; // Abaikan data tanpa tanggal
        }

        dateToCheck.setHours(0, 0, 0, 0); 
        const checkTimestamp = dateToCheck.getTime();
        
        // Bandingkan: Apakah tanggal transaksi (Kembali/Pinjam) >= Tanggal Awal Periode
        return checkTimestamp >= startTimestamp;
    });

    // --- 3. Hitung dan Tampilkan Laporan ---
    
    let totalPeminjaman = filteredTransactions.length;
    let totalDenda = filteredTransactions.reduce((sum, p) => sum + (parseInt(p.denda) || 0), 0); 
    
    // HTML Output
    let tableHTML = `
        <h3 style="margin-top: 10px; color: #ffcc00;">Laporan ${periodName}</h3>
        <p style="color: white; margin-bottom: 15px;">
            ${selectedPeriod === 'mingguan' ? `Periode: Minggu ini, dimulai dari tanggal ${startTime.toLocaleDateString('id-ID')}` : ''}
            ${selectedPeriod === 'bulanan' ? `Periode: Bulan ${startDisplayDate}` : ''}
            ${selectedPeriod === 'tahunan' ? `Periode: Tahun ${startDisplayDate}` : ''}
            ${selectedPeriod === 'semua' ? 'Menampilkan seluruh data transaksi yang pernah tercatat.' : ''}
        </p>

        <table id="tabelLaporan">
            <tr>
                <td style="font-size: 1.1em;">TOTAL TRANSAKSI PEMINJAMAN</td>
                <td style="font-size: 1.1em; font-weight: bold; color: #ffcc00;">${totalPeminjaman} Transaksi</td>
            </tr>
            <tr>
                <td style="font-size: 1.2em; font-weight: bold;">TOTAL AKUMULASI DENDA</td>
                <td style="font-size: 1.2em; font-weight: bold; color: #dc3545;">${formatRupiah(totalDenda)}</td>
            </tr>
        </table>
        
        <h3 style="margin-top: 30px; color: white;">Detail Transaksi Periode Ini:</h3>
        
        <div class="table-container">
            <table id="tabelDetailLaporan">
                <tr>
                    <th>NIS</th>
                    <th>Nama</th>
                    <th>Kelas</th>
                    <th>Buku Pinjam</th>
                    <th>Tgl Pinjam</th>
                    <th>Tgl Kembali</th>
                    <th>Denda</th>
                    <th>Status</th>
                </tr>
    `;

    // 4. Tampilkan Detail Transaksi
    const dataToDisplay = filteredTransactions; 
    
    if (dataToDisplay.length === 0) {
        tableHTML += `<tr><td colspan="8" style="text-align: center;">Tidak ada transaksi pada periode ini.</td></tr>`;
    } else {
        // Sortir berdasarkan tanggal pinjam terbaru
        dataToDisplay.sort((a, b) => new Date(b.tglPinjam) - new Date(a.tglPinjam));
        
        dataToDisplay.forEach(p => {
            const dendaValue = parseInt(p.denda) || 0;
            const statusColor = p.status === 'Pinjam' ? 'orange' : 'green';
            tableHTML += `
                <tr>
                    <td>${p.nis}</td>
                    <td>${p.nama}</td>
                    <td>${p.kelas}</td>
                    <td>${p.bukuJudul || p.bukuKode}</td>
                    <td>${p.tglPinjam}</td>
                    <td>${p.tglKembali || '-'}</td>
                    <td style="color: ${dendaValue > 0 ? '#dc3545' : 'inherit'}; font-weight: bold;">${formatRupiah(dendaValue)}</td>
                    <td style="color: ${statusColor}; font-weight: bold;">${p.status}</td>
                </tr>
            `;
        });
    }

    tableHTML += `
            </table>
        </div>
    `;
    
    laporanContainer.innerHTML = tableHTML;
    
    // Pastikan event listener laporan hanya dipasang sekali
    if (!selectElement.hasEventListener) {
        selectElement.addEventListener('change', renderLaporanTransaksi);
        selectElement.hasEventListener = true;
    }
}


// =========================================================================
// INITIALIZATION
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Check status login saat halaman dimuat
    checkLoginStatus(); 
    
    // Pastikan data dan form ter-render (untuk diakses nanti)
    renderPengunjungTable();
    renderBukuTable();
    renderBookDropdown(); 

    // Set up event listener for report filter on DOM load
    const selectElement = document.getElementById('periodeLaporan');
    if (selectElement) {
        selectElement.value = 'mingguan'; // Default selection
        // Event Listener untuk update laporan saat pilihan berubah
        if (!selectElement.hasEventListener) {
            selectElement.addEventListener('change', renderLaporanTransaksi);
            selectElement.hasEventListener = true;
        }
    }
});