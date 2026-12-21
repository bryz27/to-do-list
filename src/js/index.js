const dialog = document.getElementById("newProjectDialog");
const openNewDialog = document.getElementById("btnNew");

openNewDialog.addEventListener("click", () => {
    dialog.showModal();
});

dialog.addEventListener("close", () => {
    if (dialog.returnValue === "save") {
        const title = dialog.querySelector("input[name='title']").value;
        console.log("New Task:", title);
    }
});

const checklistInput = document.getElementById("checklistItem");
const addChecklistItem = document.getElementById("addChecklistItem");
const checklistItems = document.getElementById("checklistItems");
let checklistItemCount = 0;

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