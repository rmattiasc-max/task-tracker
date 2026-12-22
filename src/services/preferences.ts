import { UserPreferences } from '../models/types.js';
import { validateUserPreferences } from '../utils/validation.js';

const PREFERENCES_STORAGE_KEY = "task-tracker-preferences";

export function savePreferences(): void {
    try {
        const searchInput = document.querySelector<HTMLInputElement>("#task-search");
        const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
        const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
        const sortOrderFilter = document.querySelector<HTMLSelectElement>("#sort-order");

        const userPreferences = { search: "", status: "all", priority: "all", sort: "default" };

        if (searchInput) {
            userPreferences.search = searchInput.value;
        }
        if (statusFilter) {
            userPreferences.status = statusFilter.value;
        }
        if (priorityFilter) {
            userPreferences.priority = priorityFilter.value;
        }
        if (sortOrderFilter) {
            userPreferences.sort = sortOrderFilter.value;
        }

        const json = JSON.stringify(userPreferences);
        localStorage.setItem(PREFERENCES_STORAGE_KEY, json);
    } catch (error) {
        console.log("Could not save preferences:", error);
    }
}

export function loadPreferences(): void {
    try {
        const json = localStorage.getItem(PREFERENCES_STORAGE_KEY);
        if (json === null) {
            return;
        }

        const userPreferences: UserPreferences = JSON.parse(json);
        if (!validateUserPreferences(userPreferences)) {
            return;
        }

        const searchInput = document.querySelector<HTMLInputElement>("#task-search");
        const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
        const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
        const sortOrderFilter = document.querySelector<HTMLSelectElement>("#sort-order");

        if (searchInput) {
            searchInput.value = userPreferences.search;
        }
        if (statusFilter) {
            statusFilter.value = userPreferences.status;
        }
        if (priorityFilter) {
            priorityFilter.value = userPreferences.priority;
        }
        if (sortOrderFilter) {
            sortOrderFilter.value = userPreferences.sort;
        }
    } catch (error) {
        console.log("Could not load user preferences:", error);
    }
}