// --- MODUL UTAMA / PENGHUBUNG APLIKASI ---

// Variabel global untuk melacak tugas yang sedang dibuka catatannya
let activeTaskIndex = null;

// Fungsi untuk membuka sidebar catatan
function bukaSidebarCatatan(index) {
    activeTaskIndex = index;
    const task = tasks[index];
    
    const sidebar = document.getElementById("noteSidebar");
    const sidebarTitle = document.getElementById("sidebarTaskTitle");
    
    sidebar.classList.remove("hidden");
    sidebarTitle.textContent = "Tugas: " + task.text;
    
    renderSidebarNotes();
}

// Fungsi untuk merender daftar catatan di dalam sidebar
function renderSidebarNotes() {
    if (activeTaskIndex === null) return;
    const task = tasks[activeTaskIndex];
    
    const sidebarBody = document.querySelector(".sidebar-body");
    
    sidebarBody.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 15px;">
            
            <!-- BAGIAN 1: SUB-TUGAS / CHECKLIST -->
            <div>
                <h4 style="margin-bottom: 8px; font-size: 14px; color: var(--text-main);">Sub-Tugas / Langkah:</h4>
                <div style="display: flex; gap: 6px; margin-bottom: 8px;">
                    <input type="text" id="newSubtaskInput" placeholder="Tambah langkah baru..." style="flex: 1; padding: 6px 8px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-main); font-size: 13px;">
                    <button id="addSubtaskBtn" style="padding: 6px 10px; background: var(--primary); color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 13px;">Tambah</button>
                </div>
                <div id="subtasksListContainer" style="display: flex; flex-direction: column; gap: 6px; max-height: 150px; overflow-y: auto;">
                    <!-- Daftar sub-tugas dirender di sini -->
                </div>
            </div>

            <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 0;">

            <!-- BAGIAN 2: CATATAN (YANG SUDAH ADA SEBELUMNYA) -->
            <div>
                <h4 style="margin-bottom: 8px; font-size: 14px; color: var(--text-main);">Catatan Tugas:</h4>
                <textarea id="newNoteInput" placeholder="Tulis catatan di sini..." rows="3" style="width: 100%; padding: 8px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--input-bg); color: var(--text-main); resize: vertical; font-size: 13px;"></textarea>
                <button id="addNoteBtn" style="margin-top: 6px; padding: 6px 12px; background: var(--primary); color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 13px;">Simpan Catatan</button>
                
                <div id="notesListContainer" style="display: flex; flex-direction: column; gap: 6px; margin-top: 8px; max-height: 150px; overflow-y: auto;">
                    <!-- Daftar catatan dirender di sini -->
                </div>
            </div>

        </div>
    `;

    // --- LOGIKA MERENDER & MENGELOLA SUB-TUGAS ---
    const subtasksListContainer = document.getElementById("subtasksListContainer");
    
    if (!task.subtasks || task.subtasks.length === 0) {
        subtasksListContainer.innerHTML = `<p style="font-size: 12px; color: var(--text-muted); text-align: center;">Belum ada sub-tugas.</p>`;
    } else {
        task.subtasks.forEach((sub, subIdx) => {
            const subItem = document.createElement("div");
            subItem.style.display = "flex";
            subItem.style.alignItems = "center";
            subItem.style.justifyContent = "space-between";
            subItem.style.padding = "6px 8px";
            subItem.style.background = "var(--card-bg)";
            subItem.style.borderRadius = "6px";
            subItem.style.border = "1px solid var(--border-color)";
            subItem.style.fontSize = "13px";

            const leftWrapper = document.createElement("div");
            leftWrapper.style.display = "flex";
            leftWrapper.style.alignItems = "center";
            leftWrapper.style.gap = "8px";
            leftWrapper.style.flex = "1";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = sub.completed;
            checkbox.style.cursor = "pointer";
            
            // Event ketika checkbox sub-tugas dicentang/batal
            checkbox.addEventListener("change", function() {
                sub.completed = checkbox.checked;
                saveAndRender(); // Simpan ke localstorage & perbarui tampilan utama
                renderSidebarNotes(); // Perbarui sidebar
            });

            const textSpan = document.createElement("span");
            textSpan.textContent = sub.text;
            textSpan.style.color = "var(--text-main)";
            if (sub.completed) {
                textSpan.style.textDecoration = "line-through";
                textSpan.style.color = "var(--text-muted)";
            }

            leftWrapper.appendChild(checkbox);
            leftWrapper.appendChild(textSpan);

            // Tombol Hapus Sub-Tugas
            const deleteSubBtn = document.createElement("button");
            deleteSubBtn.textContent = "✕";
            deleteSubBtn.style.background = "transparent";
            deleteSubBtn.style.border = "none";
            deleteSubBtn.style.color = "var(--danger)";
            deleteSubBtn.style.cursor = "pointer";
            deleteSubBtn.style.fontWeight = "bold";
            
            deleteSubBtn.addEventListener("click", function() {
                task.subtasks.splice(subIdx, 1);
                saveAndRender();
                renderSidebarNotes();
            });

            subItem.appendChild(leftWrapper);
            subItem.appendChild(deleteSubBtn);
            subtasksListContainer.appendChild(subItem);
        });
    }

    // Event listener tombol "Tambah Sub-Tugas" di sidebar
    document.getElementById("addSubtaskBtn").addEventListener("click", function() {
        const input = document.getElementById("newSubtaskInput");
        const val = input.value.trim();
        if (val !== "") {
            if (!task.subtasks) task.subtasks = [];
            task.subtasks.push({ text: val, completed: false }); // Masukkan objek sub-tugas baru
            input.value = "";
            saveAndRender();
            renderSidebarNotes();
        }
    });

    const notesListContainer = document.getElementById("notesListContainer");

    
    
    if (!task.notes || task.notes.length === 0) {
        notesListContainer.innerHTML = `<p style="font-size: 12px; color: var(--text-muted); text-align: center;">Belum ada catatan.</p>`;
    } else {
        task.notes.forEach((noteText, noteIdx) => {
            const noteItem = document.createElement("div");
            noteItem.style.display = "flex";
            noteItem.style.justifyContent = "space-between";
            noteItem.style.alignItems = "flex-start";
            noteItem.style.padding = "8px";
            noteItem.style.background = "var(--card-bg)";
            noteItem.style.borderRadius = "6px";
            noteItem.style.border = "1px solid var(--border-color)";
            noteItem.style.fontSize = "13px";
            noteItem.style.gap = "8px";

            const textSpan = document.createElement("span");
            textSpan.textContent = noteText;
            textSpan.style.wordBreak = "break-word";
            textSpan.style.whiteSpace = "pre-wrap"; // Menjaga format enter/baris saat di-paste
            textSpan.style.flex = "1";

            const deleteNoteBtn = document.createElement("button");
            deleteNoteBtn.textContent = "✕";
            deleteNoteBtn.style.background = "transparent";
            deleteNoteBtn.style.border = "none";
            deleteNoteBtn.style.color = "var(--danger)";
            deleteNoteBtn.style.cursor = "pointer";
            deleteNoteBtn.style.fontWeight = "bold";
            
            deleteNoteBtn.addEventListener("click", function() {
                task.notes.splice(noteIdx, 1);
                saveAndRender();
                renderSidebarNotes();
            });

            noteItem.appendChild(textSpan);
            noteItem.appendChild(deleteNoteBtn);
            notesListContainer.appendChild(noteItem);
        });
    }

    // Event listener untuk tombol "Tambah Catatan" (Teks panjang/paste tidak terpecah-pecah)
    document.getElementById("addNoteBtn").addEventListener("click", function() {
        const input = document.getElementById("newNoteInput");
        const val = input.value.trim();
        
        if (val !== "") {
            if (!task.notes) task.notes = [];
            task.notes.push(val); // Menyimpan teks secara utuh
            input.value = "";
            saveAndRender();
            renderSidebarNotes();
        }
    });
}

// Fungsi untuk menutup sidebar
function tutupSidebarCatatan() {
    const sidebar = document.getElementById("noteSidebar");
    sidebar.classList.add("hidden");
    activeTaskIndex = null;
}

// ==========================================
// --- KODE PENGINGAT (REMINDERS / NOTIFICATION) ---
// ==========================================

// 1. Fungsi untuk meminta izin browser menampilkan notifikasi
function mintaIzinNotifikasi() {
    if (!("Notification" in window)) {
        alert("Browser ini tidak mendukung notifikasi desktop.");
        return;
    }

    if (Notification.permission === "default") {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                new Notification("Terima kasih!", {
                    body: "Notifikasi pengingat tugas berhasil diaktifkan."
                });
            } else {
                alert("Izin notifikasi ditolak.");
            }
        });
    } else if (Notification.permission === "granted") {
        alert("Notifikasi sudah aktif sebelumnya!");
    }
}

// 2. Fungsi untuk mengecek tugas yang tenggat waktunya hari ini
function cekPengingatTugas() {
    if (!("Notification" in window) || Notification.permission !== "granted") {
        return; 
    }

    const hariIni = new Date().toISOString().split('T')[0];

    tasks.forEach(task => {
        if (!task.completed && task.dueDate === hariIni) {
            const notifKey = `notified_${task.id}`;
            if (!sessionStorage.getItem(notifKey)) {
                new Notification("⏰ Pengingat Tugas Hari Ini!", {
                    body: `Tugas "${task.text}" harus diselesaikan hari ini!`
                });
                sessionStorage.setItem(notifKey, "true");
            }
        }
    });
}

document.addEventListener("DOMContentLoaded", function() {
    const themeToggleBtn = document.getElementById("themeToggleBtn");
    const savedTheme = localStorage.getItem("theme");
    const kanbanColumns = document.querySelectorAll(".kanban-items");
    

    kanbanColumns.forEach(column => {
        column.addEventListener("dragover", function(e) {
            e.preventDefault();
        });

        column.addEventListener("drop", function(e) {
            e.preventDefault();

            const draggedTaskId = parseFloat(e.dataTransfer.getData("text/plain"));

            const newStatus = column.dataset.status;

            const task = tasks.find(t => t.id === draggedTaskId);

            if (task) {

                task.status = newStatus;

                task.completed = (newStatus === "done");

                saveAndRender();
            }
        })
    })

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
        themeToggleBtn.textContent = "☀️"; 
    } else {
        themeToggleBtn.textContent = "🌙"; 
    }

    themeToggleBtn.addEventListener("click", function() {
        document.body.classList.toggle("dark-mode");
        const isDarkMode = document.body.classList.contains("dark-mode");
        
        themeToggleBtn.textContent = isDarkMode ? "☀️" : "🌙";
        localStorage.setItem("theme", isDarkMode ? "dark" : "light");
    });

    // Event Tombol Tambah & Input Enter
    document.getElementById("addButton").addEventListener("click", prosesTambahTugas);
    document.getElementById("taskInput").addEventListener("keydown", function(e) {
        if (e.key === "Enter") prosesTambahTugas();
    });

    // Pencarian
    document.getElementById("searchInput").addEventListener("input", renderTasks);

    // === PERBAIKAN EKSPOR DATA (AMAN & LANGSUNG DETEKSI) ===
    document.getElementById("exportBtn").addEventListener("click", function() {
        // Ambil nama user aktif langsung dari teks di pojok kanan atas atau localStorage
        let currentUser = localStorage.getItem('kanban_current_user');
        
        // Jika di localStorage kosong, coba ambil dari elemen tampilan HTML
        if (!currentUser) {
            const userDisplay = document.getElementById('loggedInUserDisplay');
            if (userDisplay && userDisplay.textContent) {
                currentUser = userDisplay.textContent.trim();
            }
        }

        if (!currentUser) {
            alert('Silakan login terlebih dahulu!');
            return;
        }

        // Ambil data spesifik milik user tersebut
        const userTasksData = localStorage.getItem(`kanban_tasks_${currentUser}`) || '[]';
        
        // Buat file JSON untuk di-download
        const blob = new Blob([userTasksData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup-kanban-${currentUser}.json`;
        a.click();
        URL.revokeObjectURL(url);
    });

    // === PERBAIKAN IMPOR DATA (AMAN & LANGSUNG DETEKSI) ===
    document.getElementById("importFile").addEventListener("change", function(event) {
        let currentUser = localStorage.getItem('kanban_current_user');
        
        if (!currentUser) {
            const userDisplay = document.getElementById('loggedInUserDisplay');
            if (userDisplay && userDisplay.textContent) {
                currentUser = userDisplay.textContent.trim();
            }
        }

        if (!currentUser) {
            alert('Silakan login terlebih dahulu!');
            event.target.value = "";
            return;
        }

        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedTasks = JSON.parse(e.target.result);
                if (!Array.isArray(importedTasks)) {
                    alert("Format file JSON tidak valid!");
                    return;
                }

                let currentTasks = JSON.parse(localStorage.getItem(`kanban_tasks_${currentUser}`)) || [];

                if (confirm("Ganti seluruh tugas dengan data impor? (Tekan OK untuk ganti total, Cancel untuk menggabungkan)")) {
                    currentTasks = importedTasks;
                } else {
                    currentTasks = currentTasks.concat(importedTasks);
                }

                localStorage.setItem(`kanban_tasks_${currentUser}`, JSON.stringify(currentTasks));
                
                if (typeof tasks !== 'undefined') {
                    tasks = currentTasks;
                }
                
                if (typeof loadTasks === 'function') {
                    loadTasks();
                } else if (typeof saveAndRender === 'function') {
                    saveAndRender();
                }

                alert("Data berhasil diimpor ke akun " + currentUser + "!");
            } catch (error) {
                alert("Gagal membaca file JSON!");
            }
            event.target.value = "";
        };
        reader.readAsText(file);
    });

    // Upload Gambar
    document.getElementById("taskImageInput").addEventListener("change", function(event) {
        const file = event.target.files[0];
        if (!file) return;

        document.getElementById("imageFileName").textContent = file.name;
        const reader = new FileReader();
        reader.onload = function(e) {
            currentImageBase64 = e.target.result;
        };
        reader.readAsDataURL(file);
    });

    // Tombol Tutup Sidebar Catatan
    const closeSidebarBtn = document.getElementById("closeSidebarBtn");
    if (closeSidebarBtn) {
        closeSidebarBtn.addEventListener("click", tutupSidebarCatatan);
    }

    

    // Jalankan render awal
    renderTasks();
    // --- PANGGIL GRAFIK SAAT PERTAMA KALI DIBUKA ---
    renderProductivityChart();
});

// ==========================================
// SISTEM AUTENTIKASI (LOGIN & REGISTER)
// ==========================================
let isRegisterMode = false;

function toggleAuthMode(e) {
    e.preventDefault();
    isRegisterMode = !isRegisterMode;
    
    const title = document.getElementById("authTitle");
    const submitBtn = document.getElementById("authSubmitBtn");
    const toggleText = document.getElementById("authToggleText");
    const toggleLink = document.getElementById("authToggleLink");
    const errorMsg = document.getElementById("authErrorMsg");
    
    errorMsg.style.display = "none";

    if (isRegisterMode) {
        title.textContent = "Daftar Akun Baru";
        submitBtn.textContent = "Daftar";
        toggleText.textContent = "Sudah punya akun?";
        toggleLink.textContent = "Masuk di sini";
    } else {
        title.textContent = "Masuk ke Kanban";
        submitBtn.textContent = "Masuk";
        toggleText.textContent = "Belum punya akun?";
        toggleLink.textContent = "Daftar di sini";
    }
}

function handleAuthSubmit() {
    const usernameInput = document.getElementById("authUsername").value.trim();
    const passwordInput = document.getElementById("authPassword").value.trim();
    const errorMsg = document.getElementById("authErrorMsg");

    if (!usernameInput || !passwordInput) {
        errorMsg.textContent = "Username dan password tidak boleh kosong!";
        errorMsg.style.display = "block";
        return;
    }

    // Ambil data database user dari localStorage
    let usersDB = JSON.parse(localStorage.getItem("kanban_users_db")) || {};

    if (isRegisterMode) {
        // PROSES REGISTER
        if (usersDB[usernameInput]) {
            errorMsg.textContent = "Username sudah digunakan! Pilih nama lain.";
            errorMsg.style.display = "block";
            return;
        }
        
        // Simpan user baru beserta passwordnya
        usersDB[usernameInput] = passwordInput;
        localStorage.setItem("kanban_users_db", JSON.stringify(usersDB));
        
        alert("Pendaftaran berhasil! Silakan masuk.");
        isRegisterMode = false;
        toggleAuthMode({ preventDefault: () => {} }); // Reset form ke mode login
        
    } else {
        // PROSES LOGIN
        if (!usersDB[usernameInput] || usersDB[usernameInput] !== passwordInput) {
            errorMsg.textContent = "Username atau password salah!";
            errorMsg.style.display = "block";
            return;
        }

        // Login Berhasil -> Simpan sesi user yang aktif
        localStorage.setItem("kanban_logged_in_user", usernameInput);
        
        // Jalankan transisi tampilan ke aplikasi utama
        checkUserSession();
    }
}

function logoutUser() {
    if (confirm("Yakin ingin keluar dari akun ini?")) {
        localStorage.removeItem("kanban_logged_in_user");
        checkUserSession(); // Sembunyikan aplikasi, tampilkan kotak login lagi
    }
}

function checkUserSession() {
    const activeUser = getCurrentUser();
    const authContainer = document.getElementById("authContainer");
    const appMainContainer = document.getElementById("appMainContainer");
    const userDisplay = document.getElementById("loggedInUserDisplay");

    if (activeUser) {
        // Jika sudah login: Sembunyikan login, tampilkan aplikasi Kanban
        authContainer.style.display = "none";
        appMainContainer.style.display = "block";
        if (userDisplay) userDisplay.textContent = `👤 ${activeUser}`;
        
        // Muat ulang data tugas milik user tersebut, lalu render papan Kanban
        tasks = loadTasks();
        kanbanColumnsData = loadColumns();
        renderTasks();
    } else {
        // Jika belum login: Tampilkan kotak login, sembunyikan Kanban
        authContainer.style.display = "flex";
        appMainContainer.style.display = "none";
    }
}

// Jalankan pengecekan sesi otomatis setiap kali halaman web pertama kali dibuka/direfresh
window.addEventListener("DOMContentLoaded", function() {
    checkUserSession();
});