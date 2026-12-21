import { deleteFromView, viewDialog } from "./elements.js";
import { state } from "./state.js";
import { loadTodos, saveTodos } from "./storage.js";
import { renderTodos } from "./todoCard.js";

deleteFromView.addEventListener("click", () => {
    if (state.viewingId === null) return;

    const remaining = loadTodos().filter((todo) => todo.id !== state.viewingId);
    saveTodos(remaining);
    viewDialog.close();
    renderTodos();
    state.viewingId = null;
});
