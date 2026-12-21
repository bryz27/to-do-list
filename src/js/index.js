const STORAGE_KEY = "todos";

const dialog = document.getElementById("newProjectDialog");
const newProjectHeading = document.getElementById("newProjectHeading");
const todoForm = dialog.querySelector("form");
const openNewDialog = document.getElementById("btnNew");
const deleteFromView = document.getElementById("deleteFromView");
const contentList = document.getElementById("content-list");

const viewDialog = document.getElementById("viewDialog");
const viewTitleText = document.getElementById("viewTitleText");
const viewDescriptionText = document.getElementById("viewDescriptionText");
const viewDueDateText = document.getElementById("viewDueDateText");
const viewNotesText = document.getElementById("viewNotesText");
const viewPriority = document.getElementById("viewPriority");
const viewChecklist = document.getElementById("viewChecklist");
const editFromView = document.getElementById("editFromView");

const checklistInput = document.getElementById("checklistItem");
const addChecklistItem = document.getElementById("addChecklistItem");
const checklistItems = document.getElementById("checklistItems");
let checklistItemCount = 0;
let viewingId = null;
let editingId = null;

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
    card.dataset.id = todo.id;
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

    return card;
}

function renderTodos() {
    contentList.replaceChildren();
    loadTodos().forEach((todo) => {
        contentList.appendChild(createTodoCard(todo));
    });
}

/* ---------- Select & delete a to-do ---------- */

function selectCard(card) {
    contentList.querySelectorAll(".todo-card").forEach((item) => {
        item.classList.toggle("is-selected", item === card);
    });
}

function openViewDialog(id) {
    const todo = loadTodos().find((item) => item.id === id);
    if (!todo) return;

    viewingId = id;
    viewTitleText.textContent = todo.title;
    viewDescriptionText.textContent = todo.description || "—";
    viewDueDateText.textContent = todo.dueDate
        ? formatDate(todo.dueDate)
        : "No due date";
    viewNotesText.textContent = todo.notes || "—";
    viewPriority.checked = todo.priority;

    viewChecklist.replaceChildren();
    if (!todo.checklist.length) {
        const empty = document.createElement("li");
        empty.className = "view-empty";
        empty.textContent = "No checklist items.";
        viewChecklist.appendChild(empty);
    } else {
        todo.checklist.forEach((entry, index) => {
            const row = document.createElement("li");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = entry.done;
            checkbox.id = `view-check-${index}`;
            checkbox.dataset.index = index;

            const label = document.createElement("label");
            label.htmlFor = checkbox.id;
            label.textContent = entry.text;
            if (entry.done) label.classList.add("is-done");

            row.append(checkbox, label);
            viewChecklist.appendChild(row);
        });
    }

    viewDialog.showModal();
}

contentList.addEventListener("click", (event) => {
    const card = event.target.closest(".todo-card");
    if (!card) return;

    selectCard(card);
    openViewDialog(Number(card.dataset.id));
});

// Checkboxes in the detail view are the only editable controls
viewChecklist.addEventListener("change", (event) => {
    const checkbox = event.target;
    if (checkbox.type !== "checkbox" || checkbox.dataset.index === undefined) return;

    const todos = loadTodos();
    const todo = todos.find((item) => item.id === viewingId);
    if (!todo) return;

    const index = Number(checkbox.dataset.index);
    todo.checklist[index].done = checkbox.checked;
    saveTodos(todos);
    checkbox.nextElementSibling.classList.toggle("is-done", checkbox.checked);
});

viewPriority.addEventListener("change", () => {
    const todos = loadTodos();
    const todo = todos.find((item) => item.id === viewingId);
    if (!todo) return;

    todo.priority = viewPriority.checked;
    saveTodos(todos);

    renderTodos();
    const card = contentList.querySelector(`[data-id="${viewingId}"]`);
    if (card) selectCard(card);
});

deleteFromView.addEventListener("click", () => {
    if (viewingId === null) return;

    const remaining = loadTodos().filter((todo) => todo.id !== viewingId);
    saveTodos(remaining);
    viewDialog.close();
    renderTodos();
    viewingId = null;
});

/* ---------- Dialog ---------- */

function resetDialog() {
    todoForm.reset();
    checklistItems.replaceChildren();
    checklistInput.value = "";
    checklistItemCount = 0;
}

function populateChecklist(entries) {
    checklistItems.replaceChildren();
    checklistItemCount = 0;

    entries.forEach((entry) => {
        const row = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = `checklist-item-${++checklistItemCount}`;
        checkbox.checked = entry.done;

        const label = document.createElement("label");
        label.htmlFor = checkbox.id;
        label.textContent = entry.text;

        row.append(checkbox, label);
        checklistItems.appendChild(row);
    });
}

function openEditDialog(id) {
    const todo = loadTodos().find((item) => item.id === id);
    if (!todo) return;

    editingId = id;
    newProjectHeading.textContent = "Edit Project";

    todoForm.elements.title.value = todo.title;
    todoForm.elements.description.value = todo.description;
    todoForm.elements.dueDate.value = todo.dueDate;
    todoForm.elements.priority.checked = todo.priority;
    todoForm.elements.notes.value = todo.notes;
    populateChecklist(todo.checklist || []);
    checklistInput.value = "";

    dialog.returnValue = "";
    dialog.showModal();
}

openNewDialog.addEventListener("click", () => {
    editingId = null;
    newProjectHeading.textContent = "New Project";
    resetDialog();
    dialog.returnValue = "";
    dialog.showModal();
});

editFromView.addEventListener("click", () => {
    const id = viewingId;
    viewDialog.close();
    openEditDialog(id);
});

dialog.addEventListener("close", () => {
    const idBeingEdited = editingId;

    if (dialog.returnValue === "save") {
        const data = new FormData(todoForm);
        const fields = {
            title: (data.get("title") || "").trim() || "Untitled task",
            description: (data.get("description") || "").trim(),
            dueDate: data.get("dueDate") || "",
            priority: data.get("priority") === "on",
            notes: (data.get("notes") || "").trim(),
            checklist: [...checklistItems.querySelectorAll("li")].map((row) => ({
                text: row.querySelector("label").textContent,
                done: row.querySelector("input").checked,
            })),
        };

        const todos = loadTodos();

        if (idBeingEdited !== null) {
            // Save points to the selected to-do, keeping its id and complete state
            const index = todos.findIndex((item) => item.id === idBeingEdited);
            if (index !== -1) {
                todos[index] = { ...todos[index], ...fields };
            }
        } else {
            todos.push({ id: Date.now(), ...fields, complete: false });
        }

        saveTodos(todos);
        renderTodos();
        resetDialog();
    }

    editingId = null;
    newProjectHeading.textContent = "New Project";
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
