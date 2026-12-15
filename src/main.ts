
// ========================================
// Types
// ========================================

type Priority = "low" | "medium" | "high";

type TaskStatus = "todo" | "in-progress" | "completed";

type Task = {
    id: string,
    title: string,
    description?: string,
    priority: Priority,
    status: TaskStatus,
    estimatedMinutes: number,
    spentMinutes: number,
    createdAt: string,
    dueDate?: string
};

type RequiredTaskDetails = {
    trimmedTitle: string,
    estimatedMinutes: number
}

type TaskFilter = (task: Task) => boolean;

// ========================================
// Data
// ========================================

const tasks: Task[] = [];

// ========================================
// Functions
// ========================================

// Check if a task exists
function taskExists(title: string): boolean {
    return tasks.some((task) => task.title.toLowerCase() === title.toLowerCase());
}

// Add a task
function addTask(
    title: string,
    priority: Priority,
    estimatedMinutes: number,
    description?: string,
    dueDate?: string
): Task | undefined {
    const trimmedTitle = title.trim();

    if (!isValidTaskDetails({ trimmedTitle, estimatedMinutes })) return undefined;

    const task: Task = {
        id: crypto.randomUUID(),
        title: trimmedTitle,
        description: description?.trim() || undefined,
        priority,
        status: "todo",
        estimatedMinutes: estimatedMinutes,
        spentMinutes: 0,
        createdAt: new Date().toISOString(),
        dueDate: dueDate || undefined
    };

    tasks.push(task);
    console.log(`Task added: ${trimmedTitle}`);

    return task;
}

// Remove a task
function removeTask(id: string): void {
    const index = tasks.findIndex((task) => task.id === id);

    if (index === -1) {
        console.log("Task not found!");
        return;
    }

    const title = tasks[index].title;
    tasks.splice(index, 1);

    console.log(`Task removed: ${title}`);
}

// Get task by id
function getTaskById(id: string): Task|undefined {
    return tasks.find((task) => task.id === id);
}

// Update a task
function updateTask(
    id: string,
    title: string,
    priority: Priority,
    estimatedMinutes: number,
    description?: string,
    dueDate?: string
): void {
    const task = getTaskById(id);

    if(!task) {
        console.log("Task not found!");
        return;
    }

    const trimmedTitle = title.trim();

    if (!isValidTaskDetails({ trimmedTitle, estimatedMinutes })) {
        console.log("Invalid task details!");
        return
    };

    task.title = trimmedTitle;
    task.priority = priority;
    task.estimatedMinutes = estimatedMinutes;
    task.description = description;
    task.dueDate = dueDate || undefined;

    console.log("Task has been updated");
}

// Update task status
function updateTaskStatus(
    id: string,
    status: TaskStatus
): void {
    const task = getTaskById(id);

    if(!task) {
        console.log("Task not found!");
        return;
    }

    task.status = status;
    console.log(`Updated task ${task.title}: ${status}`);
}

function getTasksByStatus(status: TaskStatus): Task[] {
    return tasks.filter((task) => task.status === status);
}

// Register spent time
function addSpentTime(id: string, minutes: number): void {
    const task = getTaskById(id);

    if(!task) {
        console.log("Task not found!");
        return;
    }

    if (minutes < 1 || !Number.isFinite(minutes)) {
        console.log("Spent minutes must be a finite number greater than 0!");
        return;
    }

    task.spentMinutes += minutes;

    console.log(`Added ${minutes} spent minutes to task '${task.title}'!`);
}

// Get the number of tasks
function getTaskCount(taskList: Task[] = tasks): number {
    return taskList.length;
}

// Search for tasks
function searchTasks(query: string): Task[] {
    const result = tasks.filter((task) => task.title.toLowerCase().includes(query.toLowerCase()));
    return result;
}

// Get a sorted copy of the task list
function getSortedTasks(): Task[] {
    return tasks.toSorted((a, b) => a.title.localeCompare(b.title));
}

// Get a copy of the task list
function getBackup(): Task[] {
    return structuredClone(tasks);
}

// Clear the task list
function clearTasks(): void {
    tasks.splice(0);
    console.log("All tasks removed!");
}

// Get a task list in upper case
function getTaskTitles(input: Task[] = tasks): string[] {
    return input.map((task) => task.title.toUpperCase());
}

// Get a list of task title string lengths
function getTaskTitleLengths(input: Task[] = tasks): number[] {
    return input.map((task) => task.title.length);
}

// return whether any tasks have long titles
function hasLongTasks(input: number): boolean {
    return tasks.some((task) => task.title.length > input);
}

// Get total number of characters in the titles of all tasks
function getTotalCharacters(input: Task[] = tasks): number {
    return input.reduce((accumulator, task) => accumulator + task.title.length, 0);
}

// Get a list of completed tasks
function getCompletedTasks(): Task[] {
    return getTasksByStatus("completed");
}

// Get a list of pending tasks
function getPendingTasks(): Task[] {
    return tasks.filter((task) => task.status !== "completed");
}

// Get priority label
function getPriorityLabel(priority: Priority): string {
    switch (priority) {
        case "low":
            return "Low";
        case "medium":
            return "Medium";
        case "high":
            return "High"
    }
}

// Get status label
function getStatusLabel(status: TaskStatus): string {
    switch (status) {
        case "todo":
            return "ToDo";
        case "in-progress":
            return "In progress";
        case "completed":
            return "Completed";
    }
}

// Get task by priority
function getTasksByPriority(priority: Priority): Task[] {
    return tasks.filter((task) => task.priority === priority);
}

// Sort tasks by priority
function getTasksSortedByPriority(taskList: Task[] = tasks): Task[] {
    return taskList.toSorted((a, b) => {
        if (a.priority === "low" || (a.priority === "medium" && b.priority === "high")) {
            return 1;
        }

        return -1
    });
}

// Get total estimated minutes
function getTotalEstimatedMinutes(): number {
    return tasks.reduce((accumulator, task) => accumulator + task.estimatedMinutes, 0);
}

// Get total spent minutes
function getTotalSpentMinutes(): number {
    return tasks.reduce((accumulator, task) => accumulator + task.spentMinutes, 0);
}

// Remove completed tasks
function removeCompletedTasks(): void {
    tasks.forEach((task) => {if (task.status === "completed") removeTask(task.id)});
}

// Validate task details
function isValidTaskDetails(details: RequiredTaskDetails): boolean {
    if (details.trimmedTitle === "") {
        console.log("Task title cannot be empty!");
        return false;
    }

    if (details.estimatedMinutes < 1 || !Number.isFinite(details.estimatedMinutes)) {
        console.log("Estimated minutes must be a finite number greater than 0!");
        return false;
    }

    return true;
}

// Filter tasks using supplied callback
function filterTasks(filter: TaskFilter): Task[] {
    return tasks.filter(filter);
}

// ========================================
// Rendering
// ========================================

function renderTasks(taskList: Task[] = tasks): void {
    const taskListElement = document.querySelector("#task-list");

    const emptyState = document.querySelector<HTMLElement>("#empty-state");

    if (!taskListElement || !emptyState) {
        return;
    }

    taskListElement.replaceChildren();

    emptyState.hidden = taskList.length !== 0;

    taskList.forEach((task) => {
        const taskCard = createTaskCard(task);
        taskListElement.append(taskCard);
    });

    const taskCount = document.querySelector("#task-count");

    if (taskCount) taskCount.textContent = `${getTaskCount(taskList)} tasks`;
}

renderTasks([]);

function renderStatistics(): void {
    const totalTasks = getTaskCount();
    
    const inProgressTasks = getTasksByStatus("in-progress").length;
    
    const toDoTasks = getTasksByStatus("todo").length;

    const completedTasks = getCompletedTasks().length;

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    setElementText("#total-tasks", String(totalTasks));

    setElementText("#completed-tasks", String(completedTasks));

    setElementText("#in-progress-tasks", String(inProgressTasks));

    setElementText("#todo-tasks", String(toDoTasks));

    setElementText("#completion-rate", `${String(completionRate)}%`);

    const completionProgressElement = 
        document.querySelector<HTMLProgressElement>("#completion-progress");

    if (completionProgressElement) {
        completionProgressElement.value = completionRate;
    }
}

function createTaskCard(task: Task): HTMLLIElement {
    const taskCard = document.createElement("li");

    taskCard.classList.add("task-card");
    taskCard.dataset.taskId = task.id;

    const header = document.createElement("div");
    header.classList.add("task-header");

    const content = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = task.title;

    const description = document.createElement("p");
    description.classList.add("task-description");

    description.textContent =
        task.description ?? "No description provided";

    content.append(title, description);
    header.append(content);

    taskCard.append(header);

    const meta = document.createElement("div");
    meta.classList.add("task-meta");

    const priority = document.createElement("span");

    priority.classList.add("badge", `priority-${task.priority}`);

    priority.textContent = `${getPriorityLabel(task.priority)} priority`

    const status = document.createElement("span");

    status.classList.add("badge", `status-${task.status}`);

    status.textContent = getStatusLabel(task.status);

    meta.append(priority, status);

    taskCard.append(meta);

    const timeContainer = document.createElement("div");
    timeContainer.classList.add("task-time");

    const estimatedTime = document.createElement("span");
    estimatedTime.textContent = `Estimated: ${task.estimatedMinutes} min`;
    const spentTime = document.createElement("span");
    spentTime.textContent = `Spent: ${task.spentMinutes} min`;
    const remainingTime = document.createElement("span");
    remainingTime.textContent = `Remaining: ${Math.max(task.estimatedMinutes - task.spentMinutes, 0)} min`;

    timeContainer.append(estimatedTime, spentTime, remainingTime);

    if (task.spentMinutes > task.estimatedMinutes) {
        const exceededTime = document.createElement("span");
        exceededTime.classList.add("time-exceeded");
        exceededTime.textContent = `Exceeded: ${task.spentMinutes - task.estimatedMinutes} min`;
        timeContainer.append(exceededTime);
    }

    const taskDate = document.createElement("p");
    taskDate.textContent = `Created: ${(new Date(task.createdAt)).toLocaleDateString("sv-se")}`;
    taskDate.classList.add("task-date");

    taskCard.append(timeContainer, taskDate);

    return taskCard;
}

function setElementText(selector: string, text: string): void {
    const element = document.querySelector(selector);

    if (!element) {
        return;
    }

    element.textContent = String(text);
}

// ========================================
// Application
// ========================================

const firstTask = addTask(
    "Learn TypeScript",
    "high",
    60,
    "Practice TypeScript fundamentals"
);

const secondTask = addTask(
    "Practice CSS",
    "medium",
    45,
    "Practice CSS fundamentals"
);

addTask("Practice HTML", "low", 30, "Practice HTML fundamentals");

const fourthTask = addTask(
    "Learn Git",
    "low",
    30
);

if (firstTask) {
    updateTaskStatus(firstTask.id, "in-progress");
    addSpentTime(firstTask.id, 70);
}

if (secondTask) {
    updateTaskStatus(secondTask.id, "completed");
    addSpentTime(secondTask.id, 30);
}

if (fourthTask) {
    updateTaskStatus(fourthTask.id, "in-progress");
    addSpentTime(fourthTask.id, 25);
}

renderTasks();
renderStatistics();