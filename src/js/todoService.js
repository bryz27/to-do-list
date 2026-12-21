// Domain/data layer: the only module that talks to storage.
// UI modules call these functions instead of touching JSON directly.
import { loadTodos, saveTodos } from "./storage.js";

export function getTodos() {
    return loadTodos();
}

export function getTodo(id) {
    return loadTodos().find((item) => item.id === id);
}

export function addTodo(fields) {
    const todos = loadTodos();
    const todo = { id: Date.now(), ...fields, complete: false };
    todos.push(todo);
    saveTodos(todos);
}

export function updateTodo(id, fields) {
    const todos = loadTodos();
    const index = todos.findIndex((item) => item.id === id);
    if (index === -1) return;

    todos[index] = { ...todos[index], ...fields };
    saveTodos(todos);
}

export function removeTodo(id) {
    saveTodos(loadTodos().filter((todo) => todo.id !== id));
}

export function setChecklistItemDone(id, index, done) {
    const todos = loadTodos();
    const todo = todos.find((item) => item.id === id);
    if (!todo || !todo.checklist[index]) return;

    todo.checklist[index].done = done;
    saveTodos(todos);
}

export function setPriority(id, priority) {
    const todos = loadTodos();
    const todo = todos.find((item) => item.id === id);
    if (!todo) return;

    todo.priority = priority;
    saveTodos(todos);
}
