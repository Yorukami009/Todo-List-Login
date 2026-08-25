// --- MODUL LOGIKA & TAMPILAN TUGAS (KANBAN) ---

let tasks = loadTasks();
let currentFilter = 'all';
let currentImageBase64 = "";
let kanbanColumnsData = loadColumns();

function renderTasks() {
    const kanbanBoard = document.getElementById("kanbanBoard");
    const taskCounter = document.getElementById("taskCounter");
    const searchInput = document.getElementById("searchInput");
    
    if (!kanbanBoard) return;

    // 1. Kosongkan papan Kanban utama sebelum dirender ulang
    kanbanBoard.innerHTML = "";

    const keyword = searchInput ? searchInput.value.toLowerCase() : "";
    let totalActiveTasks = 0;

    // 2. Buat kolom secara otomatis berdasarkan data kanbanColumnsData
    kanbanColumnsData.forEach(col => {
        const columnDiv = document.createElement("div");
        columnDiv.className = "kanban-column";

        // Filter tugas yang masuk ke kolom ini berdasarkan status kolom
    const tasksInThisColumn = tasks.filter(t => (t.status || "todo") === col.id);
    const filteredTasks = tasksInThisColumn.filter(t => {
        // Cek filter pencarian teks
        if (keyword && !t.text.toLowerCase().includes(keyword)) return false;
        
        // Cek filter status (Semua / Belum Selesai / Selesai)
        if (currentFilter === 'active' && (t.completed || t.status === 'done')) return false;
        if (currentFilter === 'completed' && (!t.completed && t.status !== 'done')) return false;
        
        return true;
    });

        // Hitung tugas aktif (selain yang statusnya done/selesai)
        if (col.id !== "done") {
            totalActiveTasks += filteredTasks.length;
        }

        // Header Kolom (Nama Kolom, Jumlah Tugas, & Tombol Hapus Kolom)
        const headerDiv = document.createElement("div");
        headerDiv.className = "kanban-column-header";
        
        // Buat judul & counter
        const titleSpan = document.createElement("span");
        titleSpan.innerHTML = `${col.name} <span class="kanban-counter">${filteredTasks.length}</span>`;

        headerDiv.appendChild(titleSpan);

        // Tambahkan tombol hapus kolom
        const deleteColBtn = document.createElement("button");
        deleteColBtn.textContent = "🗑️";
        deleteColBtn.title = "Hapus Kolom Ini";
        deleteColBtn.className = "kanban-col-delete-btn";
        
        deleteColBtn.addEventListener("click", function(e) {
            e.stopPropagation();
            hapusKolom(col.id);
        });

        headerDiv.appendChild(deleteColBtn);

        // Wadah Kartu (Tempat Drag and Drop)
        const itemsDiv = document.createElement("div");
        itemsDiv.className = "kanban-items";
        itemsDiv.dataset.status = col.id;

        // --- LOGIKA DRAG AND DROP KOLOM DINAMIS ---
        itemsDiv.addEventListener("dragover", function(e) {
            e.preventDefault();
        });

        itemsDiv.addEventListener("drop", function(e) {
            e.preventDefault();
            const draggedTaskId = parseFloat(e.dataTransfer.getData("text/plain"));
            const task = tasks.find(t => t.id === draggedTaskId);
            
            if (task) {
                task.status = col.id;
                task.completed = (col.id === "done");
                saveAndRender();
            }
        });

        // Masukkan kartu-kartu tugas ke dalam kolom
        filteredTasks.forEach(task => {
            const index = tasks.indexOf(task);

            // --- PEMBUATAN KARTU TUGAS (CARD) ---
            const card = document.createElement("div");
            card.className = "kanban-card";
            card.setAttribute("draggable", "true");
            card.dataset.id = task.id;

            card.addEventListener("dragstart", function(e) {
                e.dataTransfer.setData("text/plain", task.id);
                card.classList.add("dragging");
            });

            card.addEventListener("dragend", function() {
                card.classList.remove("dragging");
            });

            // Kategori & Prioritas
            const metaDiv = document.createElement("div");
            metaDiv.className = "kanban-card-meta";

            const spanCategory = document.createElement("span");
            spanCategory.textContent = task.category || "Pribadi";
            spanCategory.className = "task-category cat-" + (task.category ? task.category.toLowerCase() : "pribadi");

            const spanPriority = document.createElement("span");
            let priorityText = "Sedang";
            if (task.priority === "low") priorityText = "Rendah";
            if (task.priority === "high") priorityText = "Tinggi";
            spanPriority.textContent = priorityText;
            spanPriority.className = "task-priority priority-" + (task.priority || "medium");

            metaDiv.appendChild(spanCategory);
            metaDiv.appendChild(spanPriority);

            // Logika Pengingat Deadline
            if (task.dueDate && task.status !== "done") {
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const dueDateObj = new Date(task.dueDate);
                dueDateObj.setHours(0, 0, 0, 0);

                const diffTime = dueDateObj - today;
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                const deadlineBadge = document.createElement("span");
                deadlineBadge.className = "task-deadline-badge";

                if (diffDays < 0) {
                    card.classList.add("deadline-passed");
                    deadlineBadge.textContent = `⚠️ Terlambat (${task.dueDate})`;
                } else if (diffDays === 0) {
                    card.classList.add("deadline-soon");
                    deadlineBadge.textContent = `⏰ Deadline Hari Ini!`;
                } else if (diffDays <= 2) {
                    card.classList.add("deadline-soon");
                    deadlineBadge.textContent = `⏳ ${diffDays} hari lagi`;
                } else {
                    deadlineBadge.textContent = `📅 ${task.dueDate}`;
                }

                metaDiv.appendChild(deadlineBadge);
            }

            // Teks Tugas
            const spanTask = document.createElement("span");
            spanTask.textContent = task.text;
            spanTask.className = "kanban-card-text";
            
            if (task.status === "done") {
                spanTask.classList.add("completed");
            }

            // --- TAMPILKAN FOTO JIKA ADA ---
            if (task.image) {
                const imgPreview = document.createElement("img");
                imgPreview.src = task.image;
                imgPreview.style.width = "100%";
                imgPreview.style.maxHeight = "120px";
                imgPreview.style.objectFit = "cover";
                imgPreview.style.borderRadius = "6px";
                imgPreview.style.marginTop = "8px";
                card.appendChild(imgPreview);
            }

            spanTask.addEventListener("click", function() {
                bukaSidebarCatatan(index);
            });

            // Indikator Sub-Tugas
            let subtasksIndicatorDiv = null;
            if (task.subtasks && task.subtasks.length > 0) {
                const completedCount = task.subtasks.filter(s => s.completed).length;
                const totalCount = task.subtasks.length;

                subtasksIndicatorDiv = document.createElement("div");
                subtasksIndicatorDiv.className = "kanban-subtask-indicator";
                subtasksIndicatorDiv.textContent = `📋 Langkah: ${completedCount}/${totalCount}`;
            }

            // Tombol Aksi (Edit & Hapus)
            const actionsDiv = document.createElement("div");
            actionsDiv.className = "kanban-actions";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "kanban-btn-edit";
            editButton.addEventListener("click", function(e) {
                e.stopPropagation();
                editukanTugas(index, spanTask);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Hapus";
            deleteButton.className = "kanban-btn-delete";
            deleteButton.addEventListener("click", function(e) {
                e.stopPropagation();
                tasks.splice(index, 1);
                saveAndRender();
            });

            actionsDiv.appendChild(editButton);
            actionsDiv.appendChild(deleteButton);

            // Susun elemen kartu
            card.appendChild(metaDiv);
            card.appendChild(spanTask);
            if (subtasksIndicatorDiv) card.appendChild(subtasksIndicatorDiv);
            card.appendChild(actionsDiv);

            itemsDiv.appendChild(card);
        });

        columnDiv.appendChild(headerDiv);
        columnDiv.appendChild(itemsDiv);
        kanbanBoard.appendChild(columnDiv);
    });

    // Perbarui teks sisa tugas aktif di bawah
    if (taskCounter) {
        taskCounter.textContent = "Sisa tugas aktif: " + totalActiveTasks;
    }

    // OTOMATIS RENDERING CHART SETIAP KALI KANBAN DI-RENDER
    renderProductivityChart();
}

function saveAndRender() {
    saveTasks(tasks);
    renderTasks();
    
    // Tambahkan baris ini di dalam fungsi saveAndRender
    const tableWrapper = document.getElementById('tableViewWrapper');
    if (tableWrapper && tableWrapper.style.display !== 'none') {
        renderTableView();
    }
}

function prosesTambahTugas() {
    const taskInput = document.getElementById("taskInput");
    const categoryInput = document.getElementById("categoryInput");
    const dueDateInput = document.getElementById("dueDateInput");
    const priorityInput = document.getElementById("priorityInput");

    const rawText = taskInput.value.trim();
    if (rawText === "") {
        alert("Tugas tidak boleh kosong");
        return;
    }

    rawText.split("\n").forEach(item => {
        const cleanedText = item.trim();
        if (cleanedText !== "") {
            tasks.push({
                id: Date.now() + Math.random(),
                text: cleanedText,
                completed: false,
                status: "todo", 
                category: categoryInput ? categoryInput.value : "Pribadi",
                dueDate: dueDateInput ? dueDateInput.value : "",
                priority: priorityInput ? priorityInput.value : "medium",
                image: currentImageBase64 || null,
                notes: [],
                subtasks: []
            });
        }
    });

    saveAndRender();
    taskInput.value = "";
    if (dueDateInput) dueDateInput.value = "";
    if (priorityInput) priorityInput.value = "medium";
    
    const imageInput = document.getElementById("taskImageInput");
    if (imageInput) imageInput.value = "";
    const fileName = document.getElementById("imageFileName");
    if (fileName) fileName.textContent = "";
    currentImageBase64 = "";
}

function editukanTugas(index, spanTask) {
    const currentText = tasks[index].text;
    spanTask.innerHTML = `
        <input type="text" id="edit-input-${index}" value="${currentText}" class="kanban-edit-input">
        <button onclick="saveTask(${index})" class="kanban-btn-save-inline">Simpan</button>
    `;
    spanTask.onclick = null;
}

function saveTask(index) {
    const editInput = document.getElementById(`edit-input-${index}`);
    const newText = editInput.value.trim();
    if (newText === "") {
        alert("Tugas tidak boleh kosong!");
        return;
    }
    tasks[index].text = newText;
    saveAndRender();
}

function filterTasks(status) {
    currentFilter = status;
    renderTasks();
}

function hapusTugasSelesai() {
    if (!tasks.some(t => t.status === "done")) {
        alert("Tidak ada tugas selesai yang bisa dihapus!");
        return;
    }
    if (confirm("Yakin ingin menghapus tugas yang sudah selesai?")) {
        tasks = tasks.filter(t => t.status !== "done");
        saveAndRender();
    }
}

function tandaiSemuaSelesai() {
    if (tasks.length === 0) return;
    tasks.forEach(t => {
        t.status = "done";
        t.completed = true;
    });
    saveAndRender();
}

function hapusSemuaTugas() {
    if (tasks.length === 0) return;
    if (confirm("Yakin ingin menghapus SELURUH tugas?")) {
        tasks = [];
        saveAndRender();
    }
}

function loadColumns() {
    const saved = localStorage.getItem("kanban_columns");
    return saved ? JSON.parse(saved) : [
        { id: "todo", name: "📌 To Do" },
        { id: "in-progress", name: "⚡ In Progress" },
        { id: "done", name: "✅ Done" }
    ];
}

function saveColumns(cols) {
    localStorage.setItem("kanban_columns", JSON.stringify(cols));
    renderTasks();
}

function tambahKolomBaru() {
    const input = document.getElementById("newColumnInput");
    if (!input) return;
    
    const colName = input.value.trim();
    if (colName === "") {
        alert("Nama kolom tidak boleh kosong!");
        return;
    }

    const colId = colName.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now();

    kanbanColumnsData.push({
        id: colId,
        name: colName
    });

    saveColumns(kanbanColumnsData);
    input.value = "";
}

function hapusKolom(colId) {
    if (kanbanColumnsData.length <= 1) {
        alert("Minimal harus ada 1 kolom di papan Kanban!");
        return;
    }

    if (confirm("Yakin ingin menghapus kolom ini? Tugas di dalamnya akan dikembalikan ke To Do.")) {
        kanbanColumnsData = kanbanColumnsData.filter(col => col.id !== colId);
        
        tasks.forEach(t => {
            if (t.status === colId) {
                t.status = "todo";
            }
        });

        saveColumns(kanbanColumnsData);
        saveAndRender();
    }
}

// --- RENDERING CHART PRODUKTIVITAS ---
let myProductivityChart = null;

function renderProductivityChart() {
    // Menyesuaikan ID canvas dengan HTML ("taskChart" atau "productivityChart")
    const canvasElement = document.getElementById("taskChart") || document.getElementById("productivityChart");
    if (!canvasElement) return;

    let totalSelesai = 0;
    let totalBelum = 0;

    tasks.forEach(task => {
        if (task.completed || task.status === "done") {
            totalSelesai++;
        } else {
            totalBelum++;
        }
    });

    if (myProductivityChart) {
        myProductivityChart.destroy();
    }

    const ctx = canvasElement.getContext("2d");
    myProductivityChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Selesai', 'Belum Selesai'],
            datasets: [{
                data: [totalSelesai, totalBelum],
                backgroundColor: ['#10b981', '#3b82f6'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false, // Wajib agar grafik mematuhi CSS (100x100px)
            plugins: {
                legend: {
                    display: false // Sembunyikan legend teks bawaan agar lebih ringkas
                }
            },
            cutout: '70%'
        }
    });
}

// ==========================================
// FITUR VIEW SWITCHER (KANBAN KE TABEL)
// ==========================================
function switchView(viewType) {
    const kanbanWrapper = document.getElementById('kanbanViewWrapper');
    const tableWrapper = document.getElementById('tableViewWrapper');
    
    const btnKanban = document.getElementById('btnViewKanban');
    const btnTable = document.getElementById('btnViewTable');

    if (viewType === 'kanban') {
        kanbanWrapper.style.display = 'block';
        tableWrapper.style.display = 'none';

        btnKanban.style.background = 'var(--primary)';
        btnKanban.style.color = 'white';
        btnTable.style.background = 'var(--card-bg)';
        btnTable.style.color = 'var(--text-main)';

    } else if (viewType === 'table') {
        kanbanWrapper.style.display = 'none';
        tableWrapper.style.display = 'block';

        btnTable.style.background = 'var(--primary)';
        btnTable.style.color = 'white';
        btnKanban.style.background = 'var(--card-bg)';
        btnKanban.style.color = 'var(--text-main)';

        renderTableView();
    }
}

function renderTableView() {
    const tableBody = document.getElementById('tableBodyContainer');
    if (!tableBody) return;
    
    tableBody.innerHTML = ''; 

    if (!tasks || tasks.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="padding: 15px; text-align: center; color: var(--text-muted);">Belum ada tugas.</td></tr>`;
        return;
    }

    tasks.forEach(task => {
        const row = document.createElement('tr');
        row.style.borderBottom = '1px solid var(--border-color)';
        
        let statusLabel = task.status || "todo";
        const matchedCol = kanbanColumnsData.find(c => c.id === task.status);
        if (matchedCol) {
            statusLabel = matchedCol.name;
        }

        row.innerHTML = `
            <td style="padding: 10px; font-weight: 500;">${task.text}</td>
            <td style="padding: 10px;"><span style="padding: 3px 8px; border-radius: 4px; background: rgba(59,130,246,0.1); font-size: 11px;">${task.category || 'Pribadi'}</span></td>
            <td style="padding: 10px; text-transform: capitalize;">${task.priority || 'medium'}</td>
            <td style="padding: 10px;">${statusLabel}</td>
            <td style="padding: 10px; color: var(--text-muted);">${task.dueDate || '-'}</td>
        `;
        tableBody.appendChild(row);
    });
}
