const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const PORT = 3000;

const dataDir = path.join(__dirname, "data");
const logsDir = path.join(__dirname, "logs");
const tasksFile = path.join(dataDir, "tasks.json");
const logFile = path.join(logsDir, "app.log");
const booksFile = path.join(dataDir, "books.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function ensureProjectFiles() {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.mkdir(logsDir, { recursive: true });

    try {
        await fs.access(tasksFile);
    } catch (error) {
        await fs.writeFile(tasksFile, "[]", "utf8");
    }

    try {
        await fs.access(booksFile);
    } catch (error) {
        const defaultBooks = [
            {
                id: 1,
                title: "Кобзар",
                author: "Тарас Шевченко",
                genre: "Поезія",
                year: 1840,
                available: true
            },
            {
                id: 2,
                title: "Лісова пісня",
                author: "Леся Українка",
                genre: "Драма",
                year: 1911,
                available: true
            },
            {
                id: 3,
                title: "Тіні забутих предків",
                author: "Михайло Коцюбинський",
                genre: "Повість",
                year: 1911,
                available: false
            }
        ];

        await fs.writeFile(booksFile, JSON.stringify(defaultBooks, null, 2), "utf8");
    }

    try {
        await fs.access(logFile);
    } catch (error) {
        await fs.writeFile(logFile, "", "utf8");
    }
}

async function writeLog(message) {
    const date = new Date().toISOString();
    const logMessage = `[${date}] ${message}\n`;
    await fs.appendFile(logFile, logMessage, "utf8");
}

async function readTasks() {
    const data = await fs.readFile(tasksFile, "utf8");
    return JSON.parse(data);
}

async function saveTasks(tasks) {
    await fs.writeFile(tasksFile, JSON.stringify(tasks, null, 2), "utf8");
}

async function readBooks() {
    const data = await fs.readFile(booksFile, "utf8");

    if (data.trim() === "") {
        return [];
    }

    return JSON.parse(data);
}

app.get("/api/hello", async (req, res) => {
    await writeLog("GET /api/hello");

    res.json({
        message: "Привіт, мій друже!",
        technology: "Node.js + Express"
    });
});

app.get("/api/info", async (req, res) => {
    await writeLog("GET /api/info");

    res.json({
        project: "Node.js Express Todo App",
        author: "Володимир Стасюк",
        description: "Вебзастосунок для керування списком завдань",
        routes: [
            "GET /api/hello",
            "GET /api/info",
            "GET /api/tasks",
            "POST /api/tasks",
            "PUT /api/tasks/:id",
            "DELETE /api/tasks/:id"
        ]
    });
});

app.get("/api/tasks", async (req, res) => {
    try {
        const tasks = await readTasks();
        await writeLog("GET /api/tasks");

        res.json(tasks);
    } catch (error) {
        res.status(500).json({
            error: "Не вдалося прочитати список завдань."
        });
    }
});

app.post("/api/tasks", async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || text.trim() === "") {
            return res.status(400).json({
                error: "Текст завдання не може бути порожнім."
            });
        }

        const tasks = await readTasks();

        const newTask = {
            id: Date.now(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
        await saveTasks(tasks);
        await writeLog(`POST /api/tasks - added task: ${newTask.text}`);

        res.status(201).json(newTask);
    } catch (error) {
        res.status(500).json({
            error: "Не вдалося створити завдання."
        });
    }
});

app.put("/api/tasks/:id", async (req, res) => {
    try {
        const taskId = Number(req.params.id);
        const { completed } = req.body;

        const tasks = await readTasks();
        const task = tasks.find((item) => item.id === taskId);

        if (!task) {
            return res.status(404).json({
                error: "Завдання не знайдено."
            });
        }

        task.completed = Boolean(completed);

        await saveTasks(tasks);
        await writeLog(`PUT /api/tasks/${taskId} - updated task`);

        res.json(task);
    } catch (error) {
        res.status(500).json({
            error: "Не вдалося оновити завдання."
        });
    }
});

app.delete("/api/tasks/:id", async (req, res) => {
    try {
        const taskId = Number(req.params.id);

        const tasks = await readTasks();
        const filteredTasks = tasks.filter((item) => item.id !== taskId);

        if (tasks.length === filteredTasks.length) {
            return res.status(404).json({
                error: "Завдання не знайдено."
            });
        }

        await saveTasks(filteredTasks);
        await writeLog(`DELETE /api/tasks/${taskId} - deleted task`);

        res.json({
            message: "Завдання видалено."
        });
    } catch (error) {
        res.status(500).json({
            error: "Не вдалося видалити завдання."
        });
    }
});

app.get("/library", async (req, res) => {
    await writeLog("GET /library");

    res.sendFile(path.join(__dirname, "public", "library.html"));
});

app.get("/api/books", async (req, res) => {
    try {
        const books = await readBooks();
        await writeLog("GET /api/books");

        res.json(books);
    } catch (error) {
        console.error("Помилка читання книг:", error);

        res.status(500).json({
            error: "Не вдалося прочитати список книг."
        });
    }
});

app.use((req, res) => {
    res.status(404).json({
        error: "Маршрут не знайдено."
    });
});

ensureProjectFiles()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Сервер запущено: http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Помилка запуску сервера:", error);
    });