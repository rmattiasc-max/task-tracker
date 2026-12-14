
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

// Display task statistics
function displayStatistics(): void {
    console.log(
    `
    ================================
                STATISTICS
    ================================

    Total tasks: ${tasks.length}
    To do: ${getTasksByStatus("todo")}
    In progress: ${getTasksByStatus("in-progress")}
    Completed: ${getCompletedTasks().length}
    Completion rate: ${tasks.length === 0 ? 0 : ((getCompletedTasks().length / tasks.length) * 100).toFixed(0)}%
    `
    )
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

// Display a task list
function displayTasks(taskList: Task[] = tasks): void {
    console.log(`
    ================================
            TASK TRACKER
    ================================
    `);

if (taskList.length === 0) {
    console.log('There are no tasks to display.')
}

taskList.forEach((task, index) => {
    const { 
        title, 
        description, 
        priority, 
        status, 
        estimatedMinutes, 
        spentMinutes, 
        createdAt, 
        dueDate } = task;

    const displayDescription = description ?? "No description provided!";

    console.log(
    `
    ${index + 1}. ${title}
    --------------------------------
    Description: ${displayDescription}
    Priority: ${getPriorityLabel(priority)}
    Status: ${getStatusLabel(status)}
    Estimated time: ${estimatedMinutes} minutes
    Spent time: ${spentMinutes} minutes
    Remaining time: ${Math.max(estimatedMinutes - spentMinutes, 0)} minutes
    Exceeded time: ${Math.max(spentMinutes - estimatedMinutes, 0)} minutes
    Created: ${(new Date(createdAt).toLocaleString("sv-se"))}
    Due date: ${dueDate ?? 'No due date'}`
)});

    console.log(
    `
    --------------------------------
    Total tasks: ${getTaskCount(taskList)}
    ================================
    `);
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
    45
);

const thirdTask = addTask(
    "Learn Git",
    "low",
    30
);

addTask("", "low", 30);

if (secondTask) {
    updateTask(
        secondTask.id,
        "Practice modern CSS",
        "high",
        90,
        "Practice Flexbox and Grid"
    );
}

if (firstTask) {
    updateTaskStatus(firstTask.id, "in-progress");
    updateTaskStatus(firstTask.id, "todo");
    updateTaskStatus(firstTask.id, "completed");

    addSpentTime(firstTask.id, 20);
    addSpentTime(firstTask.id, 70);
}

displayTasks();

if (thirdTask) {
    removeTask(thirdTask.id);
}

addTask(
    "Learn Git",
    "low",
    30
);

const matches = searchTasks("Practice");
const noMatches = searchTasks("Learn");

console.log("Tasks matching 'Practice':");
displayTasks(matches);
console.log("Tasks matching 'Learn':");
displayTasks(noMatches);

console.log("Sorted tasks:");
displayTasks(getSortedTasks());

console.log("Pending tasks:");
displayTasks(getPendingTasks());

const completedTasks = filterTasks(
    (task) => task.status === "completed"
);

const highPriorityTasks = filterTasks(
    (task) => task.priority === "high"
);

console.log("Completed tasks:");
displayTasks(completedTasks);


console.log("High priority tasks:");
displayTasks(highPriorityTasks);

displayStatistics();

const backup = getBackup();
console.log("Backup tasks:")
displayTasks(backup);

console.log("Tasks sorted by priority");
displayTasks(getTasksSortedByPriority());