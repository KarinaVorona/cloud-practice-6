const API_BASE =
    "https://cloud-practice-6-api.karinavorona2006.workers.dev";

const tasksContainer = document.getElementById("tasks");
const statsContainer = document.getElementById("stats");
const message = document.getElementById("message");
const refreshBtn = document.getElementById("refreshBtn");
const statusFilter = document.getElementById("statusFilter");
const visibleCount = document.getElementById("visibleCount");

let allTasks = [];

async function loadTasks() {
    message.textContent = "Завантаження завдань...";
    message.className = "";

    try {
        const response = await fetch(`${API_BASE}/api/tasks`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        allTasks = data.tasks;

        applyFilter();

        message.textContent = `Завантажено: ${data.count}`;
    } catch (error) {
        allTasks = [];
        applyFilter();
        message.textContent = `Помилка: ${error.message}`;
        message.className = "error";
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/api/stats`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const s = data.stats;

        statsContainer.innerHTML = `
            <div class="stat">
                <strong>Усього</strong>
                <span>${s.total}</span>
            </div>
            <div class="stat">
                <strong>Нові</strong>
                <span>${s.new}</span>
            </div>
            <div class="stat">
                <strong>У роботі</strong>
                <span>${s.in_progress}</span>
            </div>
            <div class="stat">
                <strong>Виконані</strong>
                <span>${s.done}</span>
            </div>
            <div class="stat">
                <strong>Пріоритет 3</strong>
                <span>${s.high_priority}</span>
            </div>
        `;
    } catch (error) {
        statsContainer.innerHTML =
            '<p class="error">Не вдалося завантажити статистику</p>';
    }
}

function renderTasks(tasks) {
    tasksContainer.innerHTML = "";

    for (const task of tasks) {
        const card = document.createElement("article");
        card.className = `task priority-${task.priority}`;

        const categoryName =
            task.category?.name || "Без категорії";

        card.innerHTML = `
            <h3>${escapeHtml(task.title)}</h3>
            <p><strong>Категорія:</strong>
                ${escapeHtml(categoryName)}</p>
            <p><strong>Статус:</strong>
                ${escapeHtml(task.status)}</p>
            <p><strong>Пріоритет:</strong>
                ${task.priority}</p>
        `;

        tasksContainer.appendChild(card);
    }

    visibleCount.textContent =
        `Видимих карток: ${tasks.length} із ${allTasks.length}`;
}

// Індивідуальне завдання — варіант 7
function applyFilter() {
    const selectedStatus = statusFilter.value;

    const filteredTasks = selectedStatus === "all"
        ? allTasks
        : allTasks.filter(task => task.status === selectedStatus);

    renderTasks(filteredTasks);
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

async function loadAll() {
    await Promise.all([loadTasks(), loadStats()]);
}

refreshBtn.addEventListener("click", loadAll);
statusFilter.addEventListener("change", applyFilter);

loadAll();
