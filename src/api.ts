import type { Task } from "./models/types.js";
import { validateImportedTasks } from "./utils/validation.js";

export async function fetchExampleTasks(): Promise<Task[]> {
    const response = await fetch("../data/example-tasks.json");

    if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
    }

    const data: unknown = await response.json();

    return validateImportedTasks(data) ? data: [];
}