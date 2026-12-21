import {
    dialog,
    newProjectHeading,
    todoForm,
    openNewDialog,
    editFromView,
    viewDialog,
    checklistItems,
} from "./elements.js";
import { state } from "./state.js";
import { loadTodos, saveTodos } from "./storage.js";
import { renderTodos } from "./todoCard.js";
import { populateChecklist, resetChecklist } from "./checklist.js";

function resetDialog() {
    todoForm.reset();
    resetChecklist();
}

export function openEditDialog(id) {
    const todo = loadTodos().find((item) => item.id === id);
    if (!todo) return;

    state.editingId = id;
    newProjectHeading.textContent = "Edit Project";

    todoForm.elements.title.value = todo.title;
    todoForm.elements.description.value = todo.description;
    todoForm.elements.dueDate.value = todo.dueDate;
    todoForm.elements.priority.checked = todo.priority;
    todoForm.elements.notes.value = todo.notes;
    populateChecklist(todo.checklist || []);

    dialog.returnValue = "";
    dialog.showModal();
}

openNewDialog.addEventListener("click", () => {
    state.editingId = null;
    newProjectHeading.textContent = "New Project";
    resetDialog();
    dialog.returnValue = "";
    dialog.showModal();
});

editFromView.addEventListener("click", () => {
    const id = state.viewingId;
    viewDialog.close();
    openEditDialog(id);
});

dialog.addEventListener("close", () => {
    const idBeingEdited = state.editingId;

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

        if (idBeingEdited === null) {
            todos.push({ id: Date.now(), ...fields, complete: false });
        } else {
            const index = todos.findIndex((item) => item.id === idBeingEdited);
            if (index !== -1) {
                todos[index] = { ...todos[index], ...fields };
            }
        }

        saveTodos(todos);
        renderTodos();
        resetDialog();
    }

    state.editingId = null;
    newProjectHeading.textContent = "New Project";
});
