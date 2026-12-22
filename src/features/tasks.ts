import type { Task, Priority, TaskStatus, TaskFilter } from '../models/types.js'
import { saveTasks } from '../services/storage.js';
import { renderApp } from '../ui/render.js';
import { validateTask } from '../utils/validation.js';

export const tasks: Task[] = [];

export function getTasks(): Task[] {
    return tasks;
} 

// Check if a task exists
export function taskExists(title: string): boolean {
    return tasks.some((task) => task.title.toLowerCase() === title.toLowerCase());
}

// Add a task
export function addTask(
    title: string,
    priority: Priority,
    estimatedMinutes: number,
    description?: string,
    dueDate?: string
): Task | undefined {
    const trimmedTitle = title.trim();

    const validationError = validateTask(trimmedTitle, estimatedMinutes, priority);
    if (validationError !== null) {
        return undefined;
    }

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
    saveTasks();

    return task;
}

// Remove a task
export function removeTask(id: string): void {
    const index = tasks.findIndex((task) => task.id === id);

    if (index === -1) {
        console.log("Task not found!");
        return;
    }

    const title = tasks[index].title;
    tasks.splice(index, 1);
    saveTasks();

    console.log(`Task removed: ${title}`);

    renderApp();
}

// Get task by id
export function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
}

// Update a task
export function updateTask(
    id: string,
    title: string,
    priority: Priority,
    estimatedMinutes: number,
    description?: string,
    dueDate?: string
): void {
    const task = getTaskById(id);

    if (!task) {
        console.log("Task not found!");
        return;
    }

    const trimmedTitle = title.trim();

    const validationError = validateTask(trimmedTitle, estimatedMinutes, priority);
    if (validationError !== null) {
        ;
    }

    task.title = trimmedTitle;
    task.priority = priority;
    task.estimatedMinutes = estimatedMinutes;
    task.description = description;
    task.dueDate = dueDate || undefined;

    saveTasks();

    console.log("Task has been updated");
}

// Update task status
export function updateTaskStatus(
    id: string,
    status: TaskStatus
): void {
    const task = getTaskById(id);

    if (!task) {
        console.log("Task not found!");
        return;
    }

    task.status = status;
    saveTasks();

    console.log(`Updated task '${task.title}': ${status}`);
}

export function getTasksByStatus(status: TaskStatus): Task[] {
    return tasks.filter((task) => task.status === status);
}

// Register spent time
export function addSpentTime(id: string, minutes: number): void {
    const task = getTaskById(id);

    if (!task) {
        console.log("Task not found!");
        return;
    }

    if (minutes < 1 || !Number.isFinite(minutes)) {
        console.log("Spent minutes must be a finite number greater than 0!");
        return;
    }

    task.spentMinutes += minutes;
    saveTasks();

    console.log(`Added ${minutes} spent minutes to task '${task.title}'!`);
}

// Get the number of tasks
export function getTaskCount(taskList: Task[] = tasks): number {
    return taskList.length;
}

// Search for tasks
export function searchTasks(query: string): Task[] {
    const result = tasks.filter((task) => task.title.toLowerCase().includes(query.toLowerCase()));
    return result;
}

// Get a sorted copy of the task list
export function getSortedTasks(taskList: Task[] = tasks): Task[] {
    return taskList.toSorted((a, b) => a.title.localeCompare(b.title));
}

// Clear the task list
export function clearTasks(): void {
    tasks.splice(0);
    console.log("All tasks removed!");
}

// Get a task list in upper case
export function getTaskTitles(input: Task[] = tasks): string[] {
    return input.map((task) => task.title.toUpperCase());
}

// Get a list of task title string lengths
export function getTaskTitleLengths(input: Task[] = tasks): number[] {
    return input.map((task) => task.title.length);
}

// return whether any tasks have long titles
export function hasLongTasks(input: number): boolean {
    return tasks.some((task) => task.title.length > input);
}

// Get total number of characters in the titles of all tasks
export function getTotalCharacters(input: Task[] = tasks): number {
    return input.reduce((accumulator, task) => accumulator + task.title.length, 0);
}

// Get a list of completed tasks
export function getCompletedTasks(): Task[] {
    return getTasksByStatus("completed");
}

// Get a list of pending tasks
export function getPendingTasks(): Task[] {
    return tasks.filter((task) => task.status !== "completed");
}

// Get task by priority
export function getTasksByPriority(priority: Priority): Task[] {
    return tasks.filter((task) => task.priority === priority);
}

// Sort tasks by priority
export function getTasksSortedByPriority(taskList: Task[] = tasks): Task[] {
    return taskList.toSorted((a, b) => {
        if (a.priority === "low" || (a.priority === "medium" && b.priority === "high")) {
            return 1;
        }

        return -1
    });
}

// Get total estimated minutes
export function getTotalEstimatedMinutes(): number {
    return tasks.reduce((accumulator, task) => accumulator + task.estimatedMinutes, 0);
}

// Get total spent minutes
export function getTotalSpentMinutes(): number {
    return tasks.reduce((accumulator, task) => accumulator + task.spentMinutes, 0);
}

// Remove completed tasks
export function removeCompletedTasks(): void {
    tasks.forEach((task) => { if (task.status === "completed") removeTask(task.id) });
}

// Filter tasks using supplied callback
export function filterTasks(filter: TaskFilter): Task[] {
    return tasks.filter(filter);
}

export function initializeTasks(initialTasks: Task[]): void {
    tasks.length = 0;
    tasks.push(...initialTasks);
}
