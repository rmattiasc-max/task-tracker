// Skapa en array med uppgifter
const tasks: string[] = [
    "Learn TypeScript",
    "Practice CSS",
    "Learn Git", 
    "Update portfolio", 
    "Read documentation"
];

// Lägg till en uppgift, förhindra tomma uppgifter
const newTask: string = "Learn React";

if (tasks.includes(newTask)) {
    console.log(`
Task already exists!

`);
} else if (newTask === "") {
    console.log(`
Can't add an empty task

`);
} else {
    tasks.push(newTask);
    console.log(`Task added: ${newTask}`);
}

// Ta bort en uppgift
const taskToRemove = "Practice CSS";

const index = tasks.indexOf(taskToRemove);

if (index === -1) {
    console.log("Task not found!")
} else {
    tasks.splice(index, 1);
    console.log(`Task removed: ${taskToRemove}`);
}

// Sök efter en uppgift
const searchTask = "Learn Git";
const message = tasks.includes(searchTask) ? 
`Search: ${searchTask} 
Result: Task found!` :
`Search: ${searchTask}
Result: Task not found!`;
console.log(message);

// Presentera alla uppgifter
console.log(
    `
================================
         TASK TRACKER
================================

    `            
);

if (tasks.length === 0) {
    // Hantera en tom uppgiftslista
    console.log("No tasks available.\n");
} else {
    for (let i = 0; i < tasks.length; i++) {
        console.log(`${i + 1}. ${tasks[i]}`);
    }
}

console.log(`
--------------------------------
Total tasks: ${tasks.length}
================================
`);

// Skapa en kopia av uppgiftslistan
const backupTasks = [...tasks];
backupTasks.push("Learn GraphQL");

console.log("Tasks array:")
console.log(tasks);
console.log("Backup tasks array:")
console.log(backupTasks);

// Visa uppgifterna i omvänd ordning
console.log(`
================================
    REVERSED TASK TRACKER
================================

`);

for (let i = tasks.length - 1; i >= 0; i--) {
    console.log(`${i + 1}. ${tasks[i]}`);
}

console.log(`
--------------------------------
Total tasks: ${tasks.length}
================================
`);

const tasksWithEmptyStrings: string[] = [
    "Learn TypeScript",
    "Practice CSS",
    "",
    "Learn Git", 
    "Update portfolio", 
    "Read documentation",
    ""
];

console.log(`
=====================================
TASK TRACKER WITH EMPTY TASKS REMOVED
=====================================

`);

for (const task of tasksWithEmptyStrings) {
    if (task === "") {
        continue;
    }
     console.log(`${tasksWithEmptyStrings.indexOf(task) + 1}. ${task}`);
}

console.log(`
--------------------------------
Total tasks: ${tasks.length}
================================
`);

// Visa de tre första uppgifterna
const firstTasks = tasks.slice(0, 3);

console.log(
    `
================================
  TASK TRACKER - 3 FIRST TASKS
================================

    `            
);

if (firstTasks.length === 0) {
    // Hantera en tom uppgiftslista
    console.log("No tasks available.\n");
} else {
    for (const task of firstTasks) {
        if (task === "") {
            continue;
        }
        console.log(`${firstTasks.indexOf(task) + 1}. ${task}`);
    }
}

console.log(`
--------------------------------
Total tasks: ${firstTasks.length}
================================
`);

// Visa den första och den sista uppgiften

console.log(
    `
===================================
TASK TRACKER - FIRST AND LAST TASKS
===================================

    `            
);

let firstAndLast = 0;
if (tasks.length === 0) {
    // Hantera en tom uppgiftslista
    console.log("No tasks available.\n");
} else {
    for (const task of tasks) {
        if (task === "") {
            continue;
        }
        if (tasks.indexOf(task) === 0 || tasks.indexOf(task) == tasks.length - 1) {
            firstAndLast +=1;
            console.log(`${tasks.indexOf(task) + 1}. ${task}`);
        }
    }
}

console.log(`
--------------------------------
Total tasks: ${firstAndLast}
================================
`);

