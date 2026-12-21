import {
    contentList,
    viewDialog,
    viewTitleText,
    viewDescriptionText,
    viewDueDateText,
    viewNotesText,
    viewPriority,
    viewChecklist,
} from "./elements.js";
import { getTodo, setChecklistItemDone, setPriority } from "./todoService.js";
import { formatDate } from "./date.js";
import { renderTodos } from "./todoCard.js";

// This module owns which to-do is currently open in the detail view
let viewingId = null;

export function getViewingId() {
    return viewingId;
}

export function clearViewingId() {
    viewingId = null;
}

function selectCard(card) {
    contentList.querySelectorAll(".todo-card").forEach((item) => {
        item.classList.toggle("is-selected", item === card);
    });
}

export function openViewDialog(id) {
    const todo = getTodo(id);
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
    if (!getTodo(viewingId)) return;

    const index = Number(checkbox.dataset.index);
    setChecklistItemDone(viewingId, index, checkbox.checked);
    checkbox.nextElementSibling.classList.toggle("is-done", checkbox.checked);
});

viewPriority.addEventListener("change", () => {
    if (!getTodo(viewingId)) return;

    setPriority(viewingId, viewPriority.checked);

    renderTodos();
    const card = contentList.querySelector(`[data-id="${viewingId}"]`);
    if (card) selectCard(card);
});
