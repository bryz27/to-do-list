import {
    dialog,
    newProjectHeading,
    todoForm,
    openNewDialog,
    editFromView,
    viewDialog,
    checklistItems,
} from "./elements.js";
import { getViewingId } from "./viewDialog.js";
import { getTodo, addTodo, updateTodo } from "./todoService.js";
import { renderTodos } from "./todoCard.js";
import { populateChecklist, resetChecklist } from "./checklist.js";

// This module owns which to-do is being edited
let editingId = null;

function resetDialog() {
    todoForm.reset();
    resetChecklist();
}

export function openEditDialog(id) {
    const todo = getTodo(id);
    if (!todo) return;

    editingId = id;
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
    editingId = null;
    newProjectHeading.textContent = "New Project";
    resetDialog();
    dialog.returnValue = "";
    dialog.showModal();
});

editFromView.addEventListener("click", () => {
    const id = getViewingId();
    viewDialog.close();
    openEditDialog(id);
});

dialog.addEventListener("close", () => {
    const idBeingEdited = editingId;

    if (dialog.returnValue === "save") {
        // Form -> data mapping stays here; persistence goes through the service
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

        if (idBeingEdited === null) {
            addTodo(fields);
        } else {
            updateTodo(idBeingEdited, fields);
        }

        renderTodos();
        resetDialog();
    }

    editingId = null;
    newProjectHeading.textContent = "New Project";
});
