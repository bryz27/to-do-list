import {
    checklistInput,
    addChecklistItem,
    checklistItems,
} from "./elements.js";

let checklistItemCount = 0;

export function resetChecklist() {
    checklistItems.replaceChildren();
    checklistInput.value = "";
    checklistItemCount = 0;
}

export function populateChecklist(entries) {
    resetChecklist();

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
