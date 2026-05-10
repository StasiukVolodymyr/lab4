const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const helloBtn = document.getElementById("helloBtn");
const infoBtn = document.getElementById("infoBtn");
const apiResult = document.getElementById("apiResult");

async function loadTasks() {
    const response = await fetch("/api/tasks");
    const tasks = await response.json();

    renderTasks(tasks);
}

function renderTasks(tasks) {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        emptyMessage.style.display = "block";
        return;
    }

    emptyMessage.style.display = "none";

    tasks.forEach((task) => {
        const li = document.createElement("li");

        const taskLeft = document.createElement("div");
        taskLeft.className = "task-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        const span = document.createElement("span");
        span.textContent = task.text;

        if (task.completed) {
            span.classList.add("completed");
        }

        checkbox.addEventListener("change", () => {
            updateTask(task.id, checkbox.checked);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Видалити";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        taskLeft.appendChild(checkbox);
        taskLeft.appendChild(span);

        li.appendChild(taskLeft);
        li.appendChild(deleteButton);

        taskList.appendChild(li);
    });
}

async function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        alert("Введіть текст завдання.");
        return;
    }

    await fetch("/api/tasks", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
    });

    taskInput.value = "";
    loadTasks();
}

async function updateTask(id, completed) {
    await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ completed })
    });

    loadTasks();
}

async function deleteTask(id) {
    await fetch(`/api/tasks/${id}`, {
        method: "DELETE"
    });

    loadTasks();
}

async function showApiResult(url) {
    const response = await fetch(url);
    const data = await response.json();

    apiResult.textContent = JSON.stringify(data, null, 2);
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        addTask();
    }
});

helloBtn.addEventListener("click", () => {
    showApiResult("/api/hello");
});

infoBtn.addEventListener("click", () => {
    showApiResult("/api/info");
});

loadTasks();