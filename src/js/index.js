const STORAGE_KEY = "todos";

const dialog = document.getElementById("newProjectDialog");
const todoForm = dialog.querySelector("form");
const openNewDialog = document.getElementById("btnNew");
const contentList = document.getElementById("content-list");

const checklistInput = document.getElementById("checklistItem");
const addChecklistItem = document.getElementById("addChecklistItem");
const checklistItems = document.getElementById("checklistItems");
let checklistItemCount = 0;

/* ---------- localStorage (JSON) ---------- */

function loadTodos() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error("Could not read saved to-dos:", error);
        return [];
    }
}

function saveTodos(todos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

/* ---------- Rendering ---------- */

function formatDate(value) {
    const date = new Date(`${value}T00:00:00`);
    return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function createTodoCard(todo) {
    const card = document.createElement("article");
    card.className = "todo-card";
    if (todo.complete) card.classList.add("is-complete");

    const header = document.createElement("div");
    header.className = "todo-card-header";

    const title = document.createElement("h3");
    title.className = "todo-title";
    title.textContent = todo.title;
    header.appendChild(title);

    if (todo.priority) {
        const priority = document.createElement("span");
        priority.className = "todo-priority";
        priority.textContent = "Priority";
        header.appendChild(priority);
    }

    card.appendChild(header);

    const description = document.createElement("p");
    description.className = "todo-description";
    description.textContent = todo.description;
    card.appendChild(description);

    if (todo.notes) {
        const notes = document.createElement("p");
        notes.className = "todo-notes";
        notes.textContent = todo.notes;
        card.appendChild(notes);
    }

    const meta = document.createElement("div");
    meta.className = "todo-meta";
    const date = document.createElement("span");
    date.className = "todo-date";
    date.textContent = todo.dueDate
        ? `Due ${formatDate(todo.dueDate)}`
        : "No due date";
    meta.appendChild(date);
    card.appendChild(meta);

    if (todo.checklist.length) {
        const list = document.createElement("ul");
        list.className = "todo-checklist";
        todo.checklist.forEach((entry) => {
            const row = document.createElement("li");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = entry.done;
            checkbox.disabled = true;

            const label = document.createElement("span");
            label.textContent = entry.text;
            if (entry.done) label.classList.add("is-done");

            row.append(checkbox, label);
            list.appendChild(row);
        });
        card.appendChild(list);
    }

    return card;
}

function renderTodos() {
    contentList.replaceChildren();
    loadTodos().forEach((todo) => {
        contentList.appendChild(createTodoCard(todo));
    });
}

/* ---------- Dialog ---------- */

function resetDialog() {
    todoForm.reset();
    checklistItems.replaceChildren();
    checklistInput.value = "";
    checklistItemCount = 0;
}

openNewDialog.addEventListener("click", () => {
    dialog.returnValue = "";
    dialog.showModal();
});

dialog.addEventListener("close", () => {
    if (dialog.returnValue !== "save") return;

    const data = new FormData(todoForm);
    const todo = {
        id: Date.now(),
        title: (data.get("title") || "").trim() || "Untitled task",
        description: (data.get("description") || "").trim(),
        dueDate: data.get("dueDate") || "",
        priority: data.get("priority") === "on",
        notes: (data.get("notes") || "").trim(),
        checklist: [...checklistItems.querySelectorAll("li")].map((row) => ({
            text: row.querySelector("label").textContent,
            done: row.querySelector("input").checked,
        })),
        complete: false,
    };

    const todos = loadTodos();
    todos.push(todo);
    saveTodos(todos);

    renderTodos();
    resetDialog();
});

/* ---------- Checklist inside the dialog ---------- */

function addItemToChecklist() {
    const text = checklistInput.value.trim();
    if (!text) return;

    const item = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `checklist-item-${++checklistItemCount}`;

    const label = document.createElement("label");
    label.htmlFor = checkbox.id;
    label.textContent = text;

    item.append(checkbox, label);
    checklistItems.appendChild(item);

    checklistInput.value = "";
    checklistInput.focus();
}

addChecklistItem.addEventListener("click", addItemToChecklist);

// Enter should add an item, not submit (and close) the dialog
checklistInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        addItemToChecklist();
    }
});

// Restore previously saved to-dos on page load
renderTodos();
