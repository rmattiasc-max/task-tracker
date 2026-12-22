import type { Priority, TaskStatus } from '../models/types.js';

export function setElementText(selector: string, text: string): void {
    const element = document.querySelector(selector);

    if (!element) {
        return;
    }

    element.textContent = String(text);
}

// Get priority label
export function getPriorityLabel(priority: Priority): string {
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
export function getStatusLabel(status: TaskStatus): string {
    switch (status) {
        case "todo":
            return "ToDo";
        case "in-progress":
            return "In progress";
        case "completed":
            return "Completed";
    }
}