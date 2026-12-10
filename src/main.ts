// Skapa en array med uppgifter
const tasks: string[] = [
    "Learn TypeScript",
    "Practice CSS",
    "Learn Git", 
    "Update portfolio", 
    "Read documentation"
];

// ========================================
// Functions
// ========================================

// Check if a task exists
function taskExists(title: string): boolean {
    return tasks.some((task) => task.toLowerCase() === title.toLowerCase());
}

// Add a task
function addTask(title: string): void {
    const trimmedTitle = title.trim();

    if (trimmedTitle === "") {
        console.log("Task title cannot be empty!");
        return;
    }

    if (taskExists(trimmedTitle)) {
        console.log("Task already exists!");
        return;
    }

    tasks.push(trimmedTitle);

    console.log(`Task added: ${trimmedTitle}`);
}

// Remove a task
function removeTask(title: string): void {
    const index = tasks.indexOf(title);

    if (index === -1) {
        console.log("Task not found!");
        return;
    }

    tasks.splice(index, 1);

    console.log(`Task removed: ${title}`);
}

// Get the number of tasks
function getTaskCount(taskList: string[] = tasks): number {
    return taskList.length;
}

// Search for tasks
function searchTasks(query: string): string[] {
    const result = tasks.filter((task) => task.toLowerCase().includes(query.toLowerCase()));
    return result;
}

// Get a sorted copy of the task list
function getSortedTasks(): string[] {
    return tasks.toSorted();
}

// Display a task list
function displayTasks(taskList: string[] = tasks): void {
    console.log(`
================================
          TASK TRACKER
================================
`);

if (taskList.length === 0) {
    console.log('There are no tasks to display.')
    return;
}

taskList.forEach((task, index) => console.log(`${index + 1}. ${task}`));

    console.log(`
--------------------------------
Total tasks: ${getTaskCount(taskList)}
================================
`);
}

// Get a copy of the task list
function getBackup(): string[] {
    return [...tasks];
}

// Clear the task list
function clearTasks(): void {
    tasks.splice(0);
    console.log("All tasks removed!");
}

// Get a task list in upper case
function getTaskTitles(input: string[] = tasks): string[] {
    return input.map((task) => task.toUpperCase());
}

// Get a list of task title string lengths
function getTaskTitleLengths(input: string[] = tasks): number[] {
    return input.map((task) => task.length);
}

function hasLongTasks(input: number): boolean {
    return tasks.some((task) => task.length > input);
}

function getTotalCharacters(input: string[] = tasks): number {
    return input.reduce((accumulator, currentValue) => accumulator + currentValue.length, 0);
}

// ========================================
// Application
// ========================================

// Lägg till en uppgift, förhindra tomma uppgifter
addTask("Learn React");

// Ta bort en uppgift
removeTask("Practice CSS");

// Sök efter en uppgift
searchTasks("Learn Git");

// Presentera alla uppgifter
displayTasks();

// Skapa en kopia av uppgiftslistan
const backupTasks = getBackup();
backupTasks.push("Learn GraphQL");

console.log("Tasks array:")
console.log(tasks);
console.log("Backup tasks array:")
console.log(backupTasks);

// Visa uppgifterna i omvänd ordning
displayTasks(tasks.toReversed());

const tasksWithEmptyStrings: string[] = [
    "Learn TypeScript",
    "Practice CSS",
    "",
    "Learn Git", 
    "Update portfolio", 
    "Read documentation",
    ""
];

// Visa alla icke-tomma uppgifter
const taskWithoutEmptyStrings = tasksWithEmptyStrings.filter((task) => task.trim() !== "");
displayTasks(taskWithoutEmptyStrings);

// Visa de tre första uppgifterna
const firstTasks = tasks.slice(0, 3);
displayTasks(firstTasks);

// Visa den första och den sista uppgiften
const firstAndLastTasks = [tasks[0], tasks[tasks.length - 1]];
displayTasks(firstAndLastTasks);

// Clear all tasks
clearTasks();
displayTasks();

// Add tasks to the empty list
addTask("Learn TypeScript");
addTask("Learn Git");

displayTasks();

// Display task titles in uppercase
displayTasks(getTaskTitles());

// Display task title character lengths
displayTasks(getTaskTitleLengths().map((titleLength) => titleLength.toString()));

// Log whether any task title has a long title
console.log(hasLongTasks(20));
console.log(hasLongTasks(7));

// Log the combined number of characters in all task titles
console.log(getTotalCharacters());