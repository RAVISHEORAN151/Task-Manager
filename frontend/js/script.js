
// ==========================================
// TASKFLOW - API CONFIGURATION
// ==========================================

const TASK_API = `${CONFIG.API_BASE_URL}/tasks`;


// ==========================================
// TASK DATA
// ==========================================

let tasks = [];

const taskList = document.querySelector(".task-list");
const suggestions_menu = document.querySelector(".suggestions-menu");
const searchBar = document.querySelector(".searchBar");

let currentSearchName = "";
let currentSearchCategory = "";
let currentSearchPriority = "";


// ==========================================
// API REQUEST
// ==========================================

async function taskRequest(endpoint, options = {}) {

    const token = getToken();

    if (!token) {
        clearSession();
        window.location.href = "login.html";
        throw new Error("Please log in first.");
    }

    const headers = {
        "Content-Type": "application/json",
        ...options.headers,
        Authorization: `Bearer ${token}`
    };

    const response = await fetch(`${TASK_API}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({
        success: false,
        message: "Invalid server response."
    }));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}


// ==========================================
// NORMALIZE BACKEND TASK
// ==========================================

function normalizeTask(task) {

    return {
        _id: task._id,
        taskName: task.title || "",
        description: task.description || "",
        category: task.category || "Personal",
        priority: task.priority || "Medium",
        date: task.dueDate
            ? String(task.dueDate).slice(0, 10)
            : "",
        Completed: Boolean(task.completed)
    };
}


// ==========================================
// LOAD TASKS FROM MONGODB
// ==========================================

async function loadTasks() {

    if (!taskList) {
        console.error("Cannot find .task-list in index.html");
        return;
    }

    try {

        taskList.innerHTML = "<p>Loading tasks...</p>";

        const data = await taskRequest("/", {
            method: "GET"
        });

        const serverTasks = data.tasks || data.data?.tasks || [];

        tasks = serverTasks.map(normalizeTask);

        applyFilter();
        refreshAllCounts();

    } catch (error) {

        taskList.innerHTML =
            `<p>Unable to load tasks: ${escapeHTML(error.message)}</p>`;

        console.error("Load tasks error:", error);
    }
}


// ==========================================
// CLOCK
// ==========================================

function updateClock() {

    const now = new Date();

    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    const hourDeg = ((hours % 12) + minutes / 60) * 30;
    const minuteDeg = (minutes + seconds / 60) * 6;
    const secondDeg = seconds * 6;

    const hourHand = document.getElementById("hour-hand");
    const minuteHand = document.getElementById("minute-hand");
    const secondHand = document.getElementById("second-hand");

    const timeEl = document.getElementById("clock-time");
    const dateEl = document.getElementById("clock-date");

    if (hourHand) {
        hourHand.style.transform = `rotate(${hourDeg}deg)`;
    }

    if (minuteHand) {
        minuteHand.style.transform = `rotate(${minuteDeg}deg)`;
    }

    if (secondHand) {
        secondHand.style.transform = `rotate(${secondDeg}deg)`;
    }

    if (timeEl) {
        timeEl.textContent = now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    }

    if (dateEl) {

        const day = now.toLocaleDateString("en-US", {
            weekday: "long"
        });

        const date = now.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

        dateEl.textContent = `${day} · ${date}`;
    }
}

updateClock();
setInterval(updateClock, 1000);


// ==========================================
// DARK MODE
// ==========================================

const toggleBtn = document.querySelector("#theme-toggle");

if (localStorage.getItem("darkMode") === "true") {

    document.body.classList.add("dark-mode");

    if (toggleBtn) {
        toggleBtn.checked = true;
    }
}

toggleBtn?.addEventListener("change", () => {

    document.body.classList.toggle(
        "dark-mode",
        toggleBtn.checked
    );

    localStorage.setItem(
        "darkMode",
        toggleBtn.checked ? "true" : "false"
    );
});


// ==========================================
// CTRL + K SEARCH
// ==========================================

document.addEventListener("keydown", event => {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {

        event.preventDefault();

        searchBar?.focus();
    }
});


// ==========================================
// VOICE INPUT
// ==========================================

function showVoiceToast(message, ms = 2800) {

    let toast = document.querySelector(".voice-toast");

    if (!toast) {

        toast = document.createElement("div");
        toast.className = "voice-toast";

        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showVoiceToast._t);

    showVoiceToast._t = setTimeout(() => {
        toast.classList.remove("show");
    }, ms);
}


function parseVoiceAddCommand(transcript) {

    const match = transcript.trim().match(
        /^(?:add(?:\s+task)?|new\s+task|create\s+task)\s+(.+)$/i
    );

    return match ? match[1].trim() : null;
}


function detectCategoryFromText(name) {

    const n = name.toLowerCase();

    if (/buy|shop|grocery|clothes|amazon/.test(n)) {
        return "Shopping";
    }

    if (/gym|doctor|medicine|walk|health|meditat/.test(n)) {
        return "Health";
    }

    if (/meeting|work|assignment|exam|code|project|office/.test(n)) {
        return "Work";
    }

    return "Personal";
}


function detectPriorityFromText(name) {

    const n = name.toLowerCase();

    if (/urgent|asap|important|high/.test(n)) {
        return "High";
    }

    if (/low|later|someday/.test(n)) {
        return "Low";
    }

    return "Medium";
}


// ==========================================
// CREATE TASK FROM VOICE
// ==========================================

async function addTaskFromVoice(taskName) {

    try {

        await taskRequest("/", {
            method: "POST",

            body: JSON.stringify({
                title: taskName,
                category: detectCategoryFromText(taskName),
                priority: detectPriorityFromText(taskName),
                dueDate: new Date().toISOString().slice(0, 10),
                completed: false
            })
        });

        await loadTasks();

        showVoiceToast(`Task added: "${taskName}"`);

    } catch (error) {

        showVoiceToast(error.message);
    }
}


// ==========================================
// INITIALIZE VOICE SEARCH
// ==========================================

(function initVoiceSearch() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    const voiceBtn = document.getElementById("voice-btn");

    if (!voiceBtn) return;

    if (!SpeechRecognition) {

        voiceBtn.addEventListener("click", () => {
            showVoiceToast(
                "Voice input needs Chrome, Edge, or Safari."
            );
        });

        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    let listening = false;

    recognition.onstart = () => {

        listening = true;

        voiceBtn.classList.add("listening");

        showVoiceToast("Listening...", 4000);
    };

    recognition.onend = () => {

        listening = false;

        voiceBtn.classList.remove("listening");
    };

    recognition.onerror = event => {

        listening = false;

        voiceBtn.classList.remove("listening");

        if (event.error === "not-allowed") {

            showVoiceToast("Microphone permission denied.");

        } else if (event.error !== "aborted") {

            showVoiceToast("Voice error: " + event.error);
        }
    };

    recognition.onresult = async event => {

        const transcript = (
            event.results[0][0].transcript || ""
        ).trim();

        if (!transcript) return;

        const toAdd = parseVoiceAddCommand(transcript);

        if (toAdd) {

            if (searchBar) {
                searchBar.value = "";
            }

            currentSearchName = "";

            await addTaskFromVoice(toAdd);

            return;
        }

        if (searchBar) {

            searchBar.value = transcript;

            currentSearchName = transcript.toLowerCase();

            searchBar.focus();

            filterSuggestions(currentSearchName);

            applyFilter();

            showVoiceToast(`Search: "${transcript}"`);
        }
    };

    voiceBtn.addEventListener("click", () => {

        if (listening) {

            recognition.stop();

            return;
        }

        try {
            recognition.start();
        } catch (error) {
            console.error("Voice recognition error:", error);
        }
    });

})();


// ==========================================
// CATEGORY AND PRIORITY ICONS
// ==========================================

const CATEGORY_ICON = {

    Work: "fa-laptop-code",
    Personal: "fa-mug-hot",
    Shopping: "fa-bag-shopping",
    Health: "fa-spa"

};


const CATEGORY_CLASS = {

    Work: "category-work-tag",
    Personal: "category-personal-tag",
    Shopping: "category-shopping-tag",
    Health: "category-health-tag"

};


const PRIORITY_ICON = {

    High: "fa-angles-up",
    Medium: "fa-grip-lines",
    Low: "fa-angles-down"

};


// ==========================================
// HELPERS
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}


function formatDate(dateStr) {

    if (!dateStr) return "—";

    const d = new Date(dateStr);

    if (Number.isNaN(d.getTime())) {
        return dateStr;
    }

    return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// ==========================================
// CATEGORY TAG
// ==========================================

function createCategoryTag(category) {

    const span = document.createElement("span");

    span.className =
        `tag category-tag ${CATEGORY_CLASS[category] || ""}`;

    const icon = document.createElement("i");

    icon.className =
        `fa-solid ${CATEGORY_ICON[category] || "fa-folder"}`;

    span.appendChild(icon);

    span.appendChild(
        document.createTextNode(` ${category}`)
    );

    return span;
}


// ==========================================
// PRIORITY TAG
// ==========================================

function createPriorityTag(priority) {

    const span = document.createElement("span");

    span.className =
        `tag priority-tag ${String(priority).toLowerCase()}`;

    const icon = document.createElement("i");

    icon.className =
        `fa-solid ${PRIORITY_ICON[priority] || "fa-grip-lines"}`;

    span.appendChild(icon);

    span.appendChild(
        document.createTextNode(` ${priority}`)
    );

    return span;
}


// ==========================================
// CHECKBOX
// ==========================================

function createCheckbox(checked, onChange) {

    const label = document.createElement("label");

    label.className = "task-check";

    const input = document.createElement("input");

    input.type = "checkbox";
    input.className = "checkBoxStyle";
    input.checked = Boolean(checked);

    input.setAttribute(
        "aria-label",
        "Mark task complete"
    );

    const custom = document.createElement("span");

    custom.className = "custom-check";

    custom.setAttribute("aria-hidden", "true");

    custom.innerHTML = `<i class="fa-solid fa-check"></i>`;

    if (typeof onChange === "function") {

        input.addEventListener("change", () => {
            onChange(input.checked);
        });
    }

    label.appendChild(input);
    label.appendChild(custom);

    return {
        label,
        input
    };
}


// ==========================================
// UPDATE TASK ON BACKEND
// ==========================================

async function updateTaskOnServer(task, changes) {

    try {

        await taskRequest(`/${task._id}`, {

            method: "PATCH",

            body: JSON.stringify(changes)

        });

        await loadTasks();

    } catch (error) {

        alert(error.message);
    }
}


// ==========================================
// DELETE TASK TO TRASH
// ==========================================

async function deleteTask(task) {

    if (
        localStorage.getItem("prefConfirmDelete") !== "false"
    ) {

        if (!confirm("Move this task to trash?")) {
            return;
        }
    }

    try {

        await taskRequest(`/${task._id}`, {
            method: "DELETE"
        });

        await loadTasks();

    } catch (error) {

        alert(error.message);
    }
}


// ==========================================
// CREATE TASK CARD
// ==========================================

function CreateTaskItem(task) {

    const taskItem = document.createElement("article");

    taskItem.classList.add("task-item");

    const taskTitle = document.createElement("div");

    taskTitle.classList.add("task-title");

    const nameSpan = document.createElement("span");

    nameSpan.className = "task-name";

    nameSpan.textContent = task.taskName;

    if (task.Completed) {
        nameSpan.classList.add("completed-name");
    }

    const {
        label: checkLabel
    } = createCheckbox(
        task.Completed,

        async checked => {

            await updateTaskOnServer(task, {
                completed: checked
            });

        }
    );

    taskTitle.appendChild(checkLabel);
    taskTitle.appendChild(nameSpan);

    const categoryTag = createCategoryTag(task.category);

    const priorityTag = createPriorityTag(task.priority);

    const taskDate = document.createElement("div");

    taskDate.classList.add("task-date");

    const calendarIcon = document.createElement("i");

    calendarIcon.className = "fa-regular fa-calendar";

    const dateSpan = document.createElement("span");

    dateSpan.textContent = formatDate(task.date);

    taskDate.appendChild(calendarIcon);
    taskDate.appendChild(dateSpan);

    const taskActions = document.createElement("div");

    taskActions.classList.add("task-actions");

    const editBtn = document.createElement("button");

    editBtn.type = "button";

    editBtn.classList.add("icon-btn", "edit");

    editBtn.setAttribute("aria-label", "Edit task");

    editBtn.innerHTML =
        `<i class="fa-solid fa-pencil"></i>`;

    editBtn.addEventListener("click", () => {
        EditbtnTask(task, taskItem);
    });

    const deleteBtn = document.createElement("button");

    deleteBtn.type = "button";

    deleteBtn.classList.add("icon-btn", "delete");

    deleteBtn.setAttribute("aria-label", "Delete task");

    deleteBtn.innerHTML =
        `<i class="fa-regular fa-trash-can"></i>`;

    deleteBtn.addEventListener("click", () => {
        deleteTask(task);
    });

    taskActions.appendChild(editBtn);
    taskActions.appendChild(deleteBtn);

    taskItem.appendChild(taskTitle);
    taskItem.appendChild(categoryTag);
    taskItem.appendChild(priorityTag);
    taskItem.appendChild(taskDate);
    taskItem.appendChild(taskActions);

    if (taskList) {
        taskList.appendChild(taskItem);
    }

    return taskItem;
}


// ==========================================
// EDIT EXISTING TASK
// ==========================================

function EditbtnTask(task, taskItem) {

    taskItem.innerHTML = "";

    const taskTitle = document.createElement("div");

    taskTitle.classList.add("task-title");

    const {
        label: checkLabel,
        input: checkBox
    } = createCheckbox(task.Completed);

    const nameInput = document.createElement("input");

    nameInput.type = "text";
    nameInput.value = task.taskName;
    nameInput.className = "edit-input";
    nameInput.placeholder = "Task name";

    taskTitle.appendChild(checkLabel);
    taskTitle.appendChild(nameInput);

    const categorySelect = document.createElement("select");

    categorySelect.className = "edit-select";

    categorySelect.innerHTML = `
        <option value="">Select Category</option>
        <option value="Work">Work</option>
        <option value="Personal">Personal</option>
        <option value="Shopping">Shopping</option>
        <option value="Health">Health</option>
    `;

    categorySelect.value = task.category;

    const prioritySelect = document.createElement("select");

    prioritySelect.className = "edit-select";

    prioritySelect.innerHTML = `
        <option value="">Select Priority</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
    `;

    prioritySelect.value = task.priority;

    const taskDate = document.createElement("div");

    taskDate.classList.add("task-date");

    const calendarIcon = document.createElement("i");

    calendarIcon.className = "fa-regular fa-calendar";

    const dateInput = document.createElement("input");

    dateInput.type = "date";
    dateInput.value = task.date || "";
    dateInput.className = "edit-input";

    taskDate.appendChild(calendarIcon);
    taskDate.appendChild(dateInput);

    const taskActions = document.createElement("div");

    taskActions.classList.add("task-actions");

    const saveBtn = document.createElement("button");

    saveBtn.type = "button";

    saveBtn.classList.add(
        "icon-btn",
        "edit",
        "save-btn"
    );

    saveBtn.innerHTML = "<span>Save</span>";

    const deleteBtn = document.createElement("button");

    deleteBtn.type = "button";

    deleteBtn.classList.add("icon-btn", "delete");

    deleteBtn.innerHTML =
        `<i class="fa-regular fa-trash-can"></i>`;

    deleteBtn.addEventListener("click", () => {
        deleteTask(task);
    });

    taskActions.appendChild(saveBtn);
    taskActions.appendChild(deleteBtn);

    taskItem.appendChild(taskTitle);
    taskItem.appendChild(categorySelect);
    taskItem.appendChild(prioritySelect);
    taskItem.appendChild(taskDate);
    taskItem.appendChild(taskActions);

    saveBtn.addEventListener("click", async () => {

        const name = nameInput.value.trim();

        const category = categorySelect.value;

        const priority = prioritySelect.value;

        if (!name || !category || !priority) {

            alert(
                "Please fill in Task Name, Category, and Priority."
            );

            return;
        }

        await updateTaskOnServer(task, {

            title: name,
            category,
            priority,
            dueDate: dateInput.value || null,
            completed: checkBox.checked

        });
    });

    nameInput.focus();
}


// ==========================================
// ADD NEW TASK
// ==========================================

function EditTask() {

    if (!taskList) return;

    const taskItem = document.createElement("article");

    taskItem.classList.add(
        "task-item",
        "task-item-new"
    );

    const taskTitle = document.createElement("div");

    taskTitle.classList.add("task-title");

    const {
        label: checkLabel,
        input: checkBox
    } = createCheckbox(false);

    const nameInput = document.createElement("input");

    nameInput.type = "text";
    nameInput.placeholder = "Enter task name";
    nameInput.className = "edit-input";

    taskTitle.appendChild(checkLabel);
    taskTitle.appendChild(nameInput);

    const categorySelect = document.createElement("select");

    categorySelect.className = "edit-select";

    categorySelect.innerHTML = `
        <option value="">Select Category</option>
        <option value="Work">Work</option>
        <option value="Personal">Personal</option>
        <option value="Shopping">Shopping</option>
        <option value="Health">Health</option>
    `;

    const prioritySelect = document.createElement("select");

    prioritySelect.className = "edit-select";

    prioritySelect.innerHTML = `
        <option value="">Select Priority</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
    `;

    const taskDate = document.createElement("div");

    taskDate.classList.add("task-date");

    const calendarIcon = document.createElement("i");

    calendarIcon.className = "fa-regular fa-calendar";

    const dateInput = document.createElement("input");

    dateInput.type = "date";
    dateInput.className = "edit-input";

    taskDate.appendChild(calendarIcon);
    taskDate.appendChild(dateInput);

    const taskActions = document.createElement("div");

    taskActions.classList.add("task-actions");

    const saveBtn = document.createElement("button");

    saveBtn.type = "button";

    saveBtn.classList.add(
        "icon-btn",
        "edit",
        "save-btn"
    );

    saveBtn.innerHTML = "<span>Save</span>";

    const cancelBtn = document.createElement("button");

    cancelBtn.type = "button";

    cancelBtn.classList.add("icon-btn", "delete");

    cancelBtn.innerHTML =
        `<i class="fa-solid fa-xmark"></i>`;

    cancelBtn.addEventListener("click", () => {
        taskItem.remove();
    });

    taskActions.appendChild(saveBtn);
    taskActions.appendChild(cancelBtn);

    taskItem.appendChild(taskTitle);
    taskItem.appendChild(categorySelect);
    taskItem.appendChild(prioritySelect);
    taskItem.appendChild(taskDate);
    taskItem.appendChild(taskActions);

    saveBtn.addEventListener("click", async () => {

        const name = nameInput.value.trim();

        const category = categorySelect.value;

        const priority = prioritySelect.value;

        if (!name || !category || !priority) {

            alert(
                "Please fill in Task Name, Category, and Priority."
            );

            return;
        }

        saveBtn.disabled = true;

        try {

            await taskRequest("/", {

                method: "POST",

                body: JSON.stringify({

                    title: name,
                    category,
                    priority,
                    dueDate: dateInput.value || null,
                    completed: checkBox.checked

                })

            });

            await loadTasks();

        } catch (error) {

            alert(error.message);

            saveBtn.disabled = false;
        }
    });

    taskList.insertBefore(
        taskItem,
        taskList.firstChild
    );

    nameInput.focus();
}


// ==========================================
// SEARCH SUGGESTIONS
// ==========================================

function filterSuggestions(searchBarValue) {

    if (!suggestions_menu) return;

    suggestions_menu.innerHTML = "";

    if (!searchBarValue) return;

    tasks.forEach(task => {

        const match =

            task.taskName.toLowerCase().includes(searchBarValue) ||

            task.category.toLowerCase().includes(searchBarValue) ||

            task.priority.toLowerCase().includes(searchBarValue);

        if (!match) return;

        const suggestionItem = document.createElement("div");

        suggestionItem.classList.add("suggestions-item");

        suggestionItem.textContent =
            `${task.taskName} · ${task.category} · ${task.priority}`;

        suggestionItem.addEventListener("mousedown", event => {

            event.preventDefault();

            if (searchBar) {
                searchBar.value = task.taskName;
            }

            currentSearchName = task.taskName.toLowerCase();

            suggestions_menu.innerHTML = "";

            applyFilter();
        });

        suggestions_menu.appendChild(suggestionItem);
    });
}


// ==========================================
// FILTER TASKS
// ==========================================

function applyFilter() {

    if (!taskList) return;

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =

            !currentSearchName ||

            task.taskName.toLowerCase().includes(currentSearchName);

        const matchesCategory =

            !currentSearchCategory ||

            task.category.toLowerCase() === currentSearchCategory;

        const matchesPriority =

            !currentSearchPriority ||

            task.priority.toLowerCase() === currentSearchPriority;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesPriority
        );
    });

    if (filteredTasks.length === 0) {

        taskList.innerHTML = "<p>No tasks found.</p>";

        return;
    }

    filteredTasks.forEach(task => {
        CreateTaskItem(task);
    });
}


// ==========================================
// HEADER SEARCH
// ==========================================

searchBar?.addEventListener("input", event => {

    const value = event.target.value.trim().toLowerCase();

    currentSearchName = value;

    filterSuggestions(value);

    applyFilter();
});


searchBar?.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        suggestions_menu?.replaceChildren();

        applyFilter();
    }

    if (event.key === "Escape") {

        suggestions_menu?.replaceChildren();
    }
});


// ==========================================
// TOOLBAR SEARCH
// ==========================================

const toolbarSearchInput =
    document.querySelector(".toolbar-search input");


toolbarSearchInput?.addEventListener("input", event => {

    currentSearchName = event.target.value.trim().toLowerCase();

    applyFilter();
});


// ==========================================
// ADD TASK BUTTON
// ==========================================

document.querySelector(".btn-primary")?.addEventListener("click", event => {

    event.preventDefault();

    EditTask();
});


// ==========================================
// CATEGORY FILTER
// ==========================================

document.querySelectorAll(".filter-item").forEach(item => {

    item.addEventListener("click", () => {

        const category = item.dataset.category;

        currentSearchCategory =

            !category || category.toLowerCase() === "all"

                ? ""

                : category.toLowerCase();

        applyFilter();
    });
});


// ==========================================
// CATEGORY AND PRIORITY SELECT FILTERS
// ==========================================

document.querySelectorAll(".toolbar-select select").forEach(select => {

    select.addEventListener("change", () => {

        const value = select.value.trim().toLowerCase();

        const optionsText = Array.from(select.options)
            .map(option => option.textContent.toLowerCase())
            .join(" ");

        if (optionsText.includes("all categories")) {

            currentSearchCategory =
                value.includes("all") ? "" : value;

        } else {

            currentSearchPriority =
                value.includes("all") ? "" : value;
        }

        applyFilter();
    });
});


// ==========================================
// COUNTS AND STATISTICS
// ==========================================

function refreshAllCounts() {

    const totalTasks = tasks.length;

    const completedTasks =
        tasks.filter(task => task.Completed).length;

    const pendingTasks =
        tasks.filter(task => !task.Completed).length;

    const work =
        tasks.filter(task => task.category === "Work").length;

    const personal =
        tasks.filter(task => task.category === "Personal").length;

    const shopping =
        tasks.filter(task => task.category === "Shopping").length;

    const health =
        tasks.filter(task => task.category === "Health").length;

    const high =
        tasks.filter(task => task.priority === "High").length;

    const medium =
        tasks.filter(task => task.priority === "Medium").length;

    const low =
        tasks.filter(task => task.priority === "Low").length;

    document.querySelectorAll(".filter-item").forEach(item => {

        const text = item.textContent || "";

        const countSpan = item.querySelector(".count");

        if (!countSpan) return;

        if (item.dataset.category) {

            const category = item.dataset.category.toLowerCase();

            const counts = {
                all: totalTasks,
                work,
                personal,
                shopping,
                health
            };

            if (category in counts) {
                countSpan.textContent = counts[category];
            }

            return;
        }

        if (/high/i.test(text)) {
            countSpan.textContent = high;
        } else if (/medium/i.test(text)) {
            countSpan.textContent = medium;
        } else if (/low/i.test(text)) {
            countSpan.textContent = low;
        } else if (/completed/i.test(text)) {
            countSpan.textContent = completedTasks;
        } else if (/pending/i.test(text)) {
            countSpan.textContent = pendingTasks;
        } else if (/all/i.test(text)) {
            countSpan.textContent = totalTasks;
        } else if (/work/i.test(text)) {
            countSpan.textContent = work;
        } else if (/personal/i.test(text)) {
            countSpan.textContent = personal;
        } else if (/shopping/i.test(text)) {
            countSpan.textContent = shopping;
        } else if (/health/i.test(text)) {
            countSpan.textContent = health;
        }
    });

    const setText = (selector, value) => {

        const element = document.querySelector(selector);

        if (element) {
            element.textContent = value;
        }
    };

    setText(".stat-card.total .stat-value", totalTasks);

    setText(".stat-card.pending .stat-value", pendingTasks);

    setText(".stat-card.completed .stat-value", completedTasks);

    setText(".stat-card.high-priority .stat-value", high);

    setText(".badge-number", pendingTasks);
}


// ==========================================
// SORT TASKS
// ==========================================

document.querySelectorAll(".sort-row").forEach(sortRow => {

    const select = sortRow.querySelector("select");

    if (!select) return;

    select.addEventListener("change", () => {

        const value = select.value.toLowerCase();

        if (sortRow.textContent.toLowerCase().includes("date")) {

            tasks.sort((a, b) => {

                const dateA = a.date
                    ? new Date(a.date).getTime()
                    : 0;

                const dateB = b.date
                    ? new Date(b.date).getTime()
                    : 0;

                return value.includes("oldest")
                    ? dateA - dateB
                    : dateB - dateA;
            });

        } else {

            const order = {
                High: 3,
                Medium: 2,
                Low: 1
            };

            tasks.sort((a, b) => {

                const priorityA = order[a.priority] || 0;

                const priorityB = order[b.priority] || 0;

                return value.includes("low")
                    ? priorityA - priorityB
                    : priorityB - priorityA;
            });
        }

        applyFilter();
    });
});


// ==========================================
// LOAD USER PROFILE
// ==========================================

async function loadUserProfile() {

    try {

        const data = await authRequest("/me", {
            method: "GET"
        });

        const user = data.user;

        if (!user) return;

        const nameEl = document.querySelector(".user-name");

        const roleEl = document.querySelector(".user-role");

        const welcomeEl = document.querySelector(".welcome-text");

        const avatarEl = document.querySelector(".user-menu img");

        if (nameEl) {
            nameEl.textContent = user.name;
        }

        if (roleEl) {
            roleEl.textContent = user.role || "Workspace";
        }

        if (welcomeEl) {

            welcomeEl.textContent =
                `Welcome back, ${user.name}. Here's your day at a glance.`;
        }

        if (avatarEl && user.avatar) {
            avatarEl.src = user.avatar;
        }

    } catch (error) {

        console.error(
            "Profile loading error:",
            error.message
        );

        if (
            error.message.toLowerCase().includes("token") ||
            error.message.toLowerCase().includes("authentication")
        ) {

            clearSession();

            window.location.href = "login.html";
        }
    }
}


// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

async function initializeDashboard() {

    if (!getToken()) {

        window.location.href = "login.html";

        return;
    }

    if (!taskList) {

        console.error(
            "Cannot find .task-list. Check index.html."
        );

        return;
    }

    await loadUserProfile();

    await loadTasks();
}

initializeDashboard();
