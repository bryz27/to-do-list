import { contentList } from "./elements.js";
import { getTodos } from "./todoService.js";
import { formatDate } from "./date.js";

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

export function renderTodos() {
    contentList.replaceChildren();
    getTodos().forEach((todo) => {
        contentList.appendChild(createTodoCard(todo));
    });
}
