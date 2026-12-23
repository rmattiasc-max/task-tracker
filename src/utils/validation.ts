import { type Task } from '../models/types.js';

export const descriptionMaxLength = 300;
export const titleMaxLength = 80;

// Validate task details
export function validateTask(title: string, estimatedMinutes: number, description: string = ""): string | null {
    if (title === "") {
        return "Task title cannot be empty!";
    }

    if (title.length > titleMaxLength) {
        return `Title can be at most ${titleMaxLength} characters!`
    }

    if (description.length > descriptionMaxLength) {
        return `Description can be at most ${descriptionMaxLength} characters!`
    }

    if (
        estimatedMinutes < 1 ||
        !Number.isFinite(estimatedMinutes ||
            !Number.isInteger(estimatedMinutes)
        )
    ) {
        return "Estimated minutes must be a positive whole number!";
    }

    return null;
}

export function validateImportedTasks(data: unknown): data is Task[] {
    const isObjectsArray = Array.isArray(data) && data.every((item) => typeof item === "object");
    if (!isObjectsArray) {
        throw new Error("Invalid data format.");
    }

    const hasRequiredProperties = data.every((item) =>
        "id" in item && typeof item.id === "string" && !("description" in item) || typeof item.description === "string" &&
        "title" in item && typeof item.title === "string" && "status" in item &&
        "priority" in item && "estimatedMinutes" in item && typeof item.estimatedMinutes === "number" &&
        "spentMinutes" in item && typeof item.spentMinutes === "number" && "createdAt" in item);

    if (!hasRequiredProperties) {
        throw new Error("Missing required properties.");
    }

    const hasValidValues = data.every((item) =>
        validateTask(item.title, item.estimatedMinutes, item.description) === null && Number.isFinite(item.spentMinutes)
        && item.spentMinutes >= 0 && ['todo', "in-progress", "completed"].includes(item.status) && ['low', "medium", "high"].includes(item.priority) &&
        Number.isFinite(new Date(item.createdAt).getTime()) && (item.dueDate === undefined || Number.isFinite(new Date(item.dueDate).getTime())));

    if (!hasValidValues) {
        throw new Error("Non-valid property values.");
    }

    const ids = data.map((item) => item.id);

    for (let i = 0; i < ids.length - 1; i++) {
        for (let j = i + 1; j < ids.length; j++) {
            if (ids[i] === ids[j]) {
                throw new Error("Non-unique task ids.");
            }
        }
    }

    return true;
}

export function validateUserPreferences(userPreferences: any) {
    if (
        typeof userPreferences !== 'object' ||
        !('search' in userPreferences) ||
        typeof userPreferences.search !== 'string' ||
        !('status' in userPreferences) ||
        !['all', 'todo', 'in-progress', 'completed'].includes(userPreferences.status) ||
        !('priority' in userPreferences) ||
        !['all', 'low', 'medium', 'high'].includes(userPreferences.priority) ||
        !('sort' in userPreferences) ||
        !['default', 'title', 'priority'].includes(userPreferences.sort)
    ) {
        return false;
    }

    return true;
}