const controls = document.getElementById("controls");

function newButton() {
    const btnNew = document.createElement("button");
    btnNew.classList.add("btnNew");
    btnNew.type = "button";
    btnNew.textContent = "New";
    controls.appendChild(btnNew);
}

function markButton() {
    const btnMark = document.createElement("button");
    btnMark.classList.add("btnMark");
    btnMark.type = "button";
    btnMark.textContent = "Mark";
    controls.appendChild(btnMark);
}

function controlsInitialLoad() {
    newButton();
    markButton();
}

controlsInitialLoad();