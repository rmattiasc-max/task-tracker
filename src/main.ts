
// ========================================
// Types
// ========================================

type Task = {
    id: string,
    title: string,
    description?: string,
    priority: number,
    isCompleted: boolean,
    estimatedMinutes: number,
    spentMinutes: number,
    createdAt: string,
};

type RequiredTaskDetails = {
    trimmedTitle: string,
    priority: number,
    estimatedMinutes: number
}

// ========================================
// Data
// ========================================

const tasks: Task[] = [
    {
        id: crypto.randomUUID(),
        title: "Learn React",
        description: "Use the React library to build an SPA.",
        priority: 2,
        isCompleted: false,
        estimatedMinutes: 120,
        spentMinutes: 0,
        createdAt: new Date().toISOString()
    },
    {
        id: crypto.randomUUID(),
        title: "Practice C#",
        description: "Practice advanced C# language features.",
        priority: 3,
        isCompleted: false,
        estimatedMinutes: 60,
        spentMinutes: 0,
        createdAt: new Date().toISOString()
    },
    {
        id: crypto.randomUUID(),
        title: "Practice GraphQL",
        description: "Practice building applications with an alternative to REST.",
        priority: 1,
        isCompleted: false,
        estimatedMinutes: 120,
        spentMinutes: 0,
        createdAt: new Date().toISOString()
    },
    {
        id: crypto.randomUUID(),
        title: "Practice Git",
        description: "Practice basic Git commands",
        priority: 1,
        isCompleted: false,
        estimatedMinutes: 20,
        spentMinutes: 0,
        createdAt: new Date().toISOString()
    },
    {
        id: crypto.randomUUID(),
        title: "Learn Java",
        description: "Refresh and update your knowledge of Java.",
        priority: 1,
        isCompleted: false,
        estimatedMinutes: 120,
        spentMinutes: 0,
        createdAt: new Date().toISOString()
    }
];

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
    priority: number,
    estimatedMinutes: number,
    description?: string
): Task | undefined {
    const trimmedTitle = title.trim();

    if (!isValidTaskDetails({ trimmedTitle, priority, estimatedMinutes })) return undefined;

    const task: Task = {
        id: crypto.randomUUID(),
        title: trimmedTitle,
        priority,
        isCompleted: false,
        estimatedMinutes: estimatedMinutes,
        spentMinutes: 0,
        createdAt: new Date().toISOString()
    };

    if (description) task.description = description;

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
    priority: number,
    estimatedMinutes: number,
    description?: string
): void {
    const task = getTaskById(id);

    if(!task) {
        console.log("Task not found!");
        return;
    }

    const trimmedTitle = title.trim();

    if (!isValidTaskDetails({ trimmedTitle, priority, estimatedMinutes })) return;

    task.title = trimmedTitle;
    task.priority = priority;
    task.estimatedMinutes = estimatedMinutes;
    task.description = description;

    console.log("Task has been updated");
}

// Complete a task
function completeTask(id: string): void {
    const task = getTaskById(id);

    if(!task) {
        console.log("Task not found!");
        return;
    }

    task.isCompleted = true;
    console.log(`Task completed: ${task.title}`);
}

// Reopen a task
function reopenTask(id: string): void {
    const task = getTaskById(id);

    if(!task) {
        console.log("Task not found!");
        return;
    }

    if (!task.isCompleted) {
        console.log("Task is already open!")
    }

    task.isCompleted = false;
    console.log(`Task reopened: ${task.title}`);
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
    Completed: ${getCompletedTasks().length}
    Pending: ${getPendingTasks().length}
    Completion rate: ${tasks.length === 0 ? 0 : Math.round(getCompletedTasks().length / tasks.length)}%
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

taskList.forEach((task, index) => console.log(
    `
    ${index + 1}. ${task.title}
    --------------------------------
    Description: ${task.description || "No description provided"}
    Priority: ${getPriorityLabel(task.priority)}
    Status: ${getStatusLabel(task.isCompleted)}
    Estimated time: ${task.estimatedMinutes} minutes
    Spent time: ${task.spentMinutes} minutes
    Remaining time: ${Math.max(task.estimatedMinutes - task.spentMinutes, 0)} minutes
    Exceeded time: ${Math.max(task.spentMinutes - task.estimatedMinutes, 0)} minutes
    Created: ${(new Date(task.createdAt).toLocaleString("sv-se"))}`
));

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
    return tasks.filter((task) => task.isCompleted);
}

// Get a list of pending tasks
function getPendingTasks(): Task[] {
    return tasks.filter((task) => !task.isCompleted);
}

// Get priority label
function getPriorityLabel(priority: number): string {
    switch (priority) {
        case 1:
            return "Low";
        case 2:
            return "medium";
        case 3:
            return "High"
        default:
            return "Unknown";
    }
}

// Get status label
function getStatusLabel(isCompleted: boolean): string {
    return isCompleted ? "Completed" : "Not completed";
}

// Get task by priority
function getTasksByPriority(priority: number): Task[] {
    return tasks.filter((task) => task.priority === priority);
}

// Sort tasks by priority
function sortTasksByPriority(taskList: Task[] = tasks): Task[] {
    return taskList.toSorted((a, b) => b.priority - a.priority);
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
    tasks.forEach((task) => {if (task.isCompleted) removeTask(task.id)});
}

// Validate task details
function isValidTaskDetails(details: RequiredTaskDetails): boolean {
    if (details.trimmedTitle === "") {
        console.log("Task title cannot be empty!");
        return false;
    }

    if (![1, 2, 3].includes(details.priority)) {
        console.log("Task priority must be 1, 2 or 3!");
        return false;
    }

    if (details.estimatedMinutes < 1 || !Number.isFinite(details.estimatedMinutes)) {
        console.log("Estimated minutes must be a finite number greater than 0!");
        return false;
    }

    return true;
}

// ========================================
// Application
// ========================================

const htmlTask = addTask("Practice HTML", 1, 60, "Practice building the structure of a web page.");
const cssTask = addTask("Learn CSS", 2, 120, "Learn how to style a web page.");
addTask(" ", 3, 70, "Learn how to make a web page interactive and build web applications.");
addTask("Learn React", 3, -120, "Learn a SPA library.");
addTask("Practice Git", 5, 40, "Practice git commands.");

displayTasks();
const task: Task|undefined = htmlTask ? getTaskById(htmlTask.id) : undefined;
const nonExistingTask = getTaskById("1");
console.log(`Task with non-existing id: ${nonExistingTask}`);

if (task && cssTask) {
    updateTask(task.id, "Practice HTML", 2, 60);
    completeTask(task.id);
    reopenTask(task.id);
    addSpentTime(task.id, 20);
    addSpentTime(task.id, 70);
    removeTask(cssTask.id);
    
    console.log("Tasks after updating, completing and adding time to the HTML task and removing the CSS task:")
    displayTasks();
    
    completeTask(task.id);

    const matches = searchTasks("Practice");
    const noMatches = searchTasks("Test");
    
    console.log("Tasks matching 'Practice':");
    displayTasks(matches);
    console.log("Tasks matching 'Test':");
    displayTasks(noMatches);
    
    console.log("Completed tasks:");
    displayTasks(getCompletedTasks());
    
    const pending = getPendingTasks();
    console.log("Pending tasks:");
    displayTasks(pending);
    
    console.log("Sorted tasks:");
    displayTasks(getSortedTasks());
    
    displayStatistics()

    const backup = getBackup();
    if (backup.length > 0) {
        console.log("Before changing the first element of a backup:");
        displayTasks([backup[0]]);
        backup[0].isCompleted = !backup[0].isCompleted;
        console.log("After changing the first element of a backup:");
        displayTasks([backup[0]]);
    }
}

console.log("Tasks with priority 3:")
displayTasks(getTasksByPriority(3));

console.log("Tasks sorted by priority:");
displayTasks(sortTasksByPriority());

console.log("Total estimated minutes");
console.log(getTotalEstimatedMinutes());

console.log("Total spent minutes");
console.log(getTotalSpentMinutes());

console.log("Tasks before removing completed tasks");
displayTasks();

const taskToRemove = tasks.find((task) => task.isCompleted === false);
if (taskToRemove) completeTask(taskToRemove.id);
removeCompletedTasks();
console.log("Tasks after removing completed tasks");
displayTasks();