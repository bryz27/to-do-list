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
import { state } from "./state.js";
import { loadTodos, saveTodos } from "./storage.js";
import { formatDate } from "./date.js";
import { renderTodos } from "./todoCard.js";

function selectCard(card) {
    contentList.querySelectorAll(".todo-card").forEach((item) => {
        item.classList.toggle("is-selected", item === card);
    });
}

export function openViewDialog(id) {
    const todo = loadTodos().find((item) => item.id === id);
    if (!todo) return;

    state.viewingId = id;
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
    const todo = todos.find((item) => item.id === state.viewingId);
    if (!todo) return;

    const index = Number(checkbox.dataset.index);
    todo.checklist[index].done = checkbox.checked;
    saveTodos(todos);
    checkbox.nextElementSibling.classList.toggle("is-done", checkbox.checked);
});

viewPriority.addEventListener("change", () => {
    const todos = loadTodos();
    const todo = todos.find((item) => item.id === state.viewingId);
    if (!todo) return;

    todo.priority = viewPriority.checked;
    saveTodos(todos);

    renderTodos();
    const card = contentList.querySelector(`[data-id="${state.viewingId}"]`);
    if (card) selectCard(card);
});
