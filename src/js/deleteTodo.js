import { deleteFromView, viewDialog } from "./elements.js";
import { getViewingId, clearViewingId } from "./viewDialog.js";
import { removeTodo } from "./todoService.js";
import { renderTodos } from "./todoCard.js";

deleteFromView.addEventListener("click", () => {
    const id = getViewingId();
    if (id === null) return;

    removeTodo(id);
    viewDialog.close();
    renderTodos();
    clearViewingId();
});
