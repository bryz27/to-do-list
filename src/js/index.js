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
})