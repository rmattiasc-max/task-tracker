import type { Task, UserPreferences } from '../models/types.js';
import { getTasks } from '../features/tasks.js';
import { validateUserPreferences } from '../utils/validation.js';

const STORAGE_KEY = "task-tracker-tasks";
export const LAST_SAVED_STORAGE_KEY = "task-tracker-last-saved";


export function saveTasks(): void {
    try {
        const json = JSON.stringify(getTasks());
        localStorage.setItem(STORAGE_KEY, json);

        const date = new Date().toISOString();
        localStorage.setItem(LAST_SAVED_STORAGE_KEY, date);
    } catch (error) {
        console.log('Could not save tasks:', error);
    }
}

export function loadTasks(): Task[] {
    try {
        const json = localStorage.getItem(STORAGE_KEY);

        if (json === null) {
            return [];
        }

        const parsedTasks: unknown = JSON.parse(json);

        if (!Array.isArray(parsedTasks)) {
            throw new Error("Stored tasks must be an array");
        }

        return parsedTasks;
    } catch (error) {
        console.log("Could not load tasks:", error);

        return [];
    }
}