import { getEditingTaskId } from './render.js';
import { openTaskForm, closeTaskForm, showFormError, showFormSuccess, renderApp } from './render.js';
import { saveTasks } from '../services/storage.js';
import { addTask, clearTasks, getTaskById, updateTask, getTasks, initializeTasks } from '../features/tasks.js';
import { validateTask, titleMaxLength, descriptionMaxLength } from '../utils/validation.js';
import { addFileInputEventListener } from '../services/backup.js';
import { fetchExampleTasks } from "../api.js";

function initializeExampleTasksEvents(): void {
    const button = document.querySelector<HTMLButtonElement>("#load-example-tasks-button");
    
    if (!button) return;
    
    button.addEventListener("click", async () => {
        if (getTasks().length > 0) {
            alert("There are already existing tasks!");
            return;
        }
        button.disabled = true;

        const spinner = document.createElement("span");
        spinner.classList.add("spinner");
        spinner.ariaLabel = "Loading";
        spinner.role="status";
        //const spinner = document.querySelector<HTMLElement>('.spinner');
        button.append(spinner);

        try {
            const exampleTasks = await fetchExampleTasks();

            if (getTasks().length > 0) {
                alert("There are already existing tasks!");
                return;
            }

            if (!saveTasks(exampleTasks)) {
                throw new Error("Could not save example tasks.");
            }

            initializeTasks(exampleTasks);
            renderApp();
            alert("Example tasks loaded successfully!");
        } catch (error) {
            console.error(error);
        } finally {
            spinner.remove()
            button.disabled = false;
            button.textContent = "Load example tasks";
        }
    });
}

function initializeFormEvents(): void {
    const newTaskButton = document.querySelector<HTMLButtonElement>("#new-task-button");
    const formSection = document.querySelector<HTMLDialogElement>("#task-form-section");
    const form = document.querySelector<HTMLFormElement>("#task-form");
    const titleInput = document.querySelector<HTMLInputElement>("#task-title");
    const descriptionInput = document.querySelector<HTMLTextAreaElement>("#task-description");
    const priorityInput = document.querySelector<HTMLSelectElement>("#task-priority");
    const estimatedMinutesInput = document.querySelector<HTMLInputElement>("#task-estimated-minutes");
    const cancelTaskButton = document.querySelector<HTMLButtonElement>("#cancel-task-button");
    const clearTasksButton = document.querySelector("#clear-tasks-button")

    if (clearTasksButton) {
        clearTasksButton.addEventListener("click", () => {
            const confirmed = confirm("Are you sure you want to clear all tasks?");

            if (!confirmed) {
                return;
            }

            clearTasks();
            saveTasks();

            renderApp();
        });
    }

    if (newTaskButton && formSection) {
        newTaskButton.disabled = false;
        newTaskButton.addEventListener("click", () => openTaskForm());
        addEventListener("keydown", (event) => {
            if (event.key === "Escape" && formSection.open) {
                closeTaskForm();
            }
        })
    }

    if (cancelTaskButton) {
        cancelTaskButton.addEventListener("click", closeTaskForm)
    }

    if (
        form &&
        titleInput &&
        descriptionInput &&
        priorityInput &&
        estimatedMinutesInput
    ) {
        form.addEventListener("submit", (event) => {
            event.preventDefault();

            const title = titleInput.value.trim();
            const description = descriptionInput.value.trim();
            const priority = priorityInput.value;
            const estimatedMinutes = estimatedMinutesInput.valueAsNumber;

            // Validate task
            const validationError = validateTask(title, estimatedMinutes, description);

            if (validationError !== null) {
                showFormError(validationError);
                return;
            }

            if (
                priority !== "low" &&
                priority !== "medium" &&
                priority !== "high"
            ) {
                showFormError("Invalid priority");
                return;
            }

            const editingTaskId = getEditingTaskId();
            if (editingTaskId !== null) {
                const existingTask = getTaskById(editingTaskId);

                if (!existingTask) {
                    showFormError("Task not found!");
                    return;
                }

                updateTask(
                    editingTaskId,
                    title,
                    priority,
                    estimatedMinutes,
                    description
                );

                showFormSuccess("Task updated successfully!");
            } else {
                const task = addTask(
                    title,
                    priority,
                    estimatedMinutes,
                    description
                );

                if (!task) {
                    showFormError("Could not create task!");
                    return;
                }

                showFormSuccess("Task created successfully!");
            }
            renderApp();
            setTimeout(() => {
                closeTaskForm();
            }, 1000);
        })

        const taskTitleLengthElement = document.querySelector("#task-title-length-message");
        const taskDescriptionLengthElement = document.querySelector("#task-description-length-message");

        if (taskTitleLengthElement) {
            titleInput.addEventListener("keydown", () => taskTitleLengthElement.textContent = `${titleInput.value.length} / ${titleMaxLength} characters`);
        }

        if (taskDescriptionLengthElement) {
            descriptionInput.addEventListener("keydown", () => taskDescriptionLengthElement.textContent = `${descriptionInput.value.length} / ${descriptionMaxLength} characters`);
        }
    }
}

export function initializeEvents(): void {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
    const sortOrderFilter = document.querySelector<HTMLSelectElement>("#sort-order");
    const resetFiltersButton = document.querySelector<HTMLButtonElement>("#reset-filters-button");

    if (resetFiltersButton) {
        resetFiltersButton.disabled = false;

        resetFiltersButton.addEventListener("click", resetFilters);
    }

    if (searchInput) {
        searchInput.disabled = false;

        searchInput.addEventListener("input", renderApp);
    }

    if (statusFilter) {
        statusFilter.disabled = false;

        statusFilter.addEventListener("change", renderApp);
    }

    if (priorityFilter) {
        priorityFilter.disabled = false;

        priorityFilter.addEventListener("change", renderApp);
    }

    if (sortOrderFilter) {
        sortOrderFilter.disabled = false;

        sortOrderFilter.addEventListener("change", renderApp);
    }

    addFileInputEventListener();

    initializeFormEvents();
    initializeExampleTasksEvents();
}



function resetFilters(): void {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
    const sortOrderFilter = document.querySelector<HTMLSelectElement>("#sort-order");

    if (searchInput) {
        searchInput.value = "";
    }

    if (statusFilter) {
        statusFilter.value = "all";
    }

    if (priorityFilter) {
        priorityFilter.value = "all";
    }

    if (sortOrderFilter) {
        sortOrderFilter.value = "default";
    }

    renderApp();
}
