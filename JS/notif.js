// 1. Fungsi untuk meminta izin memunculkan notifikasi dari browser
function mintaIzinNotifikasi() {
    // Cek apakah browser mendukung fitur Notification
    if (!("Notification" in window)) {
        alert("Browser ini tidak mendukung notifikasi desktop.");
        return;
    }

    // Jika izin belum pernah diminta, tampilkan popup izin browser
    if (Notification.permission === "default") {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                new Notification("Terima kasih!", {
                    body: "Notifikasi pengingat tugas berhasil diaktifkan.",
                    icon: "https://cdn-icons-png.flaticon.com/512/3233/3233483.png" // Contoh ikon
                });
            } else {
                alert("Izin notifikasi ditolak. Anda tidak akan menerima pengingat.");
            }
        });
    } else if (Notification.permission === "granted") {
        alert("Notifikasi sudah aktif sebelumnya!");
    }
}


// 2. Fungsi untuk mengecek tugas yang tenggat waktunya hari ini
function cekPengingatTugas() {
    // Pastikan izin sudah diberikan oleh pengguna
    if (!("Notification" in window) || Notification.permission !== "granted") {
        return; 
    }

    // Ambil tanggal hari ini dengan format YYYY-MM-DD (sesuai input date HTML)
    const hariIni = new Date().toISOString().split('T')[0];

    // Periksa setiap tugas yang ada di dalam array tasks
    tasks.forEach(task => {
        // Jika tugas belum selesai dan tanggal deadline-nya sama dengan hari ini
        if (!task.completed && task.dueDate === hariIni) {
            
            // Buat kunci unik agar notifikasi tidak muncul berulang-ulang kali dalam 1 sesi
            const notifKey = `notified_${task.id}`;
            if (!sessionStorage.getItem(notifKey)) {
                
                // Munculkan Notifikasi Browser
                new Notification("⏰ Pengingat Tugas Hari Ini!", {
                    body: `Tugas "${task.text}" harus diselesaikan hari ini!`,
                    icon: "https://cdn-icons-png.flaticon.com/512/3233/3233483.png"
                });

                // Tandai bahwa tugas ini sudah diberi tahu di sesi ini
                sessionStorage.setItem(notifKey, "true");
            }
        }
    });
}