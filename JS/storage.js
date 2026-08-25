// --- MODUL PENYIMPANAN BERBASIS USER YANG LOGIN ---

function getCurrentUser() {
    return localStorage.getItem("kanban_logged_in_user") || null;
}

function loadTasks() {
    const user = getCurrentUser();
    if (!user) return [];
    
    // Kunci localStorage sekarang unik per user, contoh: "kanban_tasks_budi"
    const saved = localStorage.getItem(`kanban_tasks_${user}`);
    return saved ? JSON.parse(saved) : [];
}

function saveTasks(tasksToSave) {
    const user = getCurrentUser();
    if (!user) return;
    
    localStorage.setItem(`kanban_tasks_${user}`, JSON.stringify(tasksToSave));
}

function loadColumns() {
    const user = getCurrentUser();
    if (!user) return [{ id: "todo", name: "📌 To Do" }, { id: "in-progress", name: "⚡ In Progress" }, { id: "done", name: "✅ Done" }];
    
    const saved = localStorage.getItem(`kanban_columns_${user}`);
    return saved ? JSON.parse(saved) : [
        { id: "todo", name: "📌 To Do" },
        { id: "in-progress", name: "⚡ In Progress" },
        { id: "done", name: "✅ Done" }
    ];
}

function saveColumns(cols) {
    const user = getCurrentUser();
    if (!user) return;
    localStorage.setItem(`kanban_columns_${user}`, JSON.stringify(cols));
    renderTasks();
}

// Fungsi untuk memuat data kolom Kanban
function loadColumns() {
    const savedColumns = localStorage.getItem("kanban_columns");
    // Jika belum ada data tersimpan, berikan 3 kolom default awal
    return savedColumns ? JSON.parse(savedColumns) : [
        { id: "todo", name: "📌 To Do" },
        { id: "in-progress", name: "⚡ In Progress" },
        { id: "done", name: "✅ Done" }
    ];
}

// Fungsi untuk menyimpan data kolom Kanban
function saveColumns(columns) {
    localStorage.setItem("kanban_columns", JSON.stringify(columns));
}