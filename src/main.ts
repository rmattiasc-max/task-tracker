
// ========================================
// Types
// ========================================

type Priority = "low" | "medium" | "high";

type TaskStatus = "todo" | "in-progress" | "completed";

type Task = {
    id: string,
    title: string,
    description?: string,
    priority: Priority,
    status: TaskStatus,
    estimatedMinutes: number,
    spentMinutes: number,
    createdAt: string,
    dueDate?: string
};

type TaskFilter = (task: Task) => boolean;

interface UserPreferences {
    search: string;
    status: string;
    priority: string;
    sort: string;
}

// ========================================
// Data
// ========================================

const tasks: Task[] = [];

const descriptionMaxLength = 300;
const titleMaxLength = 80;

let editingTaskId: string | null = null;

const STORAGE_KEY = "task-tracker-tasks";
const PREFERENCES_STORAGE_KEY = "task-tracker-preferences";
const LAST_SAVED_STORAGE_KEY = "task-tracker-last-saved";

const EXPORT_FILE_NAME = "task-tracker-backup.json";

// ========================================
// Application logic
// ========================================

// Storage

function saveTasks(): void {
    try {
        const json = JSON.stringify(tasks);
        localStorage.setItem(STORAGE_KEY, json);

        const date = new Date().toISOString();
        localStorage.setItem(LAST_SAVED_STORAGE_KEY, date);
    } catch (error) {
        console.log('Could not save tasks:', error);
    }
}

function loadTasks(): Task[] {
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

function savePreferences(): void {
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

function loadPreferences(): void {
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

function validateUserPreferences(userPreferences: any) {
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

// Check if a task exists
function taskExists(title: string): boolean {
    return tasks.some((task) => task.title.toLowerCase() === title.toLowerCase());
}

// Add a task
function addTask(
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
function removeTask(id: string): void {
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
function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
}

// Update a task
function updateTask(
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
function updateTaskStatus(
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

function getTasksByStatus(status: TaskStatus): Task[] {
    return tasks.filter((task) => task.status === status);
}

// Register spent time
function addSpentTime(id: string, minutes: number): void {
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
function getTaskCount(taskList: Task[] = tasks): number {
    return taskList.length;
}

// Search for tasks
function searchTasks(query: string): Task[] {
    const result = tasks.filter((task) => task.title.toLowerCase().includes(query.toLowerCase()));
    return result;
}

// Get a sorted copy of the task list
function getSortedTasks(taskList: Task[] = tasks): Task[] {
    return taskList.toSorted((a, b) => a.title.localeCompare(b.title));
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
    return getTasksByStatus("completed");
}

// Get a list of pending tasks
function getPendingTasks(): Task[] {
    return tasks.filter((task) => task.status !== "completed");
}

// Get priority label
function getPriorityLabel(priority: Priority): string {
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
function getStatusLabel(status: TaskStatus): string {
    switch (status) {
        case "todo":
            return "ToDo";
        case "in-progress":
            return "In progress";
        case "completed":
            return "Completed";
    }
}

// Get task by priority
function getTasksByPriority(priority: Priority): Task[] {
    return tasks.filter((task) => task.priority === priority);
}

// Sort tasks by priority
function getTasksSortedByPriority(taskList: Task[] = tasks): Task[] {
    return taskList.toSorted((a, b) => {
        if (a.priority === "low" || (a.priority === "medium" && b.priority === "high")) {
            return 1;
        }

        return -1
    });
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
    tasks.forEach((task) => { if (task.status === "completed") removeTask(task.id) });
}

// Validate task details
function validateTask(title: string, estimatedMinutes: number, description: string = ""): string | null {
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

// Filter tasks using supplied callback
function filterTasks(filter: TaskFilter): Task[] {
    return tasks.filter(filter);
}

function createTaskCard(task: Task): HTMLLIElement {
    const taskCard = document.createElement("li");

    taskCard.classList.add("task-card");
    taskCard.dataset.taskId = task.id;

    const header = document.createElement("div");
    header.classList.add("task-header");

    const content = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = task.title;

    const description = document.createElement("p");
    description.classList.add("task-description");

    description.textContent =
        task.description ?? "No description provided";

    content.append(title, description);
    header.append(content);

    taskCard.append(header);

    const meta = document.createElement("div");
    meta.classList.add("task-meta");

    const priority = document.createElement("span");

    priority.classList.add("badge", `priority-${task.priority}`);

    priority.textContent = `${getPriorityLabel(task.priority)} priority`

    const status = document.createElement("span");

    status.classList.add("badge", `status-${task.status}`);

    status.textContent = getStatusLabel(task.status);

    meta.append(priority, status);

    taskCard.append(meta);

    const timeContainer = document.createElement("div");
    timeContainer.classList.add("task-time");

    const estimatedTime = document.createElement("span");
    estimatedTime.textContent = `Estimated: ${task.estimatedMinutes} min`;
    const spentTime = document.createElement("span");
    spentTime.textContent = `Spent: ${task.spentMinutes} min`;
    const remainingTime = document.createElement("span");
    remainingTime.textContent = `Remaining: ${Math.max(task.estimatedMinutes - task.spentMinutes, 0)} min`;

    timeContainer.append(estimatedTime, spentTime, remainingTime);

    if (task.spentMinutes > task.estimatedMinutes) {
        const exceededTime = document.createElement("span");
        exceededTime.classList.add("time-exceeded");
        exceededTime.textContent = `Exceeded: ${task.spentMinutes - task.estimatedMinutes} min`;
        timeContainer.append(exceededTime);
    }

    const taskDate = document.createElement("p");
    taskDate.textContent = `Created: ${(new Date(task.createdAt)).toLocaleDateString("sv-se")}`;
    taskDate.classList.add("task-date");

    taskCard.append(timeContainer, taskDate);
    // Create status select
    const statusSelect = document.createElement("select");

    statusSelect.setAttribute("aria-label", `Change status for ${task.title}`);

    const statuses: TaskStatus[] = [
        "todo",
        "in-progress",
        "completed"
    ];

    statuses.forEach((status) => {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = getStatusLabel(status);
        statusSelect.append(option);
    });

    statusSelect.value = task.status;

    statusSelect.addEventListener("change", () => {
        const newStatus = statusSelect.value;

        if (
            newStatus === "todo" ||
            newStatus === "in-progress" ||
            newStatus === "completed"
        ) {
            updateTaskStatus(task.id, newStatus);

            renderApp();
        }
    })

    // Create actions container
    const actions = document.createElement("div");
    actions.classList.add("task-actions");

    // Create delete button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";

    deleteButton.classList.add("button", "button-danger");

    // Create edit button
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.classList.add("button");
    editButton.setAttribute(
        "aria-label",
        `Edit: ${task.title}`
    )
    editButton.addEventListener("click", () => openTaskForm(task));

    // Register event listener
    deleteButton.addEventListener("click", () => {
        const confirmed = confirm("Are you sure you want to delete the task?");

        if (!confirmed) {
            return;
        }

        removeTask(task.id);

        renderApp();
    });

    // Create button for adding spent time
    const addTimeButton = document.createElement("button");
    addTimeButton.type = "button";
    addTimeButton.textContent = "+15 min";

    addTimeButton.classList.add("button", "button-primary");

    // Register event listener
    addTimeButton.addEventListener("click", () => {
        addSpentTime(task.id, 15);

        renderApp();
    });

    // Append elements
    actions.append(statusSelect, addTimeButton, editButton, deleteButton);
    taskCard.append(actions);

    return taskCard;
}

function getVisibleTasks(): Task[] {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
    const sortOrderDropdown = document.querySelector<HTMLSelectElement>("#sort-order");

    const query = searchInput?.value ?? "";
    const status = statusFilter?.value ?? "all";
    const priority = priorityFilter?.value ?? "all";
    const sortOrder = sortOrderDropdown?.value ?? "default";

    let visibleTasks = searchTasks(query);

    if (status !== "all") {
        visibleTasks = visibleTasks.filter((task) => task.status === status);
    }

    if (priority !== "all") {
        visibleTasks = visibleTasks.filter((task) => task.priority === priority);
    }

    if (sortOrder === "title") {
        visibleTasks = getSortedTasks(visibleTasks);
    } else if (sortOrder === "priority") {
        visibleTasks = getTasksSortedByPriority(visibleTasks);
    }

    return visibleTasks;
}

function setElementText(selector: string, text: string): void {
    const element = document.querySelector(selector);

    if (!element) {
        return;
    }

    element.textContent = String(text);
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

// ========================================
// Rendering
// ========================================

function showFormError(message: string): void {
    const errorElement = document.querySelector("#form-error");

    if (errorElement) {
        errorElement.textContent = message;
    }
}

function showFormSuccess(message: string): void {
    const successElement = document.querySelector("#form-success");

    if (successElement) {
        successElement.textContent = message;
    }
}

function openTaskForm(task?: Task): void {
    const form = document.querySelector<HTMLFormElement>("#task-form");
    const formSection = document.querySelector<HTMLDialogElement>("#task-form-section");
    const formHeading = document.querySelector("#form-heading");
    const titleInput = document.querySelector<HTMLInputElement>("#task-title");
    const descriptionInput = document.querySelector<HTMLTextAreaElement>("#task-description");
    const priorityInput = document.querySelector<HTMLSelectElement>("#task-priority");
    const estimatedMinutesInput = document.querySelector<HTMLInputElement>("#task-estimated-minutes");

    if (
        !form ||
        !formSection ||
        !formHeading ||
        !titleInput ||
        !descriptionInput ||
        !priorityInput ||
        !estimatedMinutesInput
    ) {
        return;
    }

    if (task) {
        formHeading.textContent = "Edit task";

        editingTaskId = task.id;
        titleInput.value = task.title;
        descriptionInput.value = task.description ?? "";
        priorityInput.value = task.priority;
        estimatedMinutesInput.valueAsNumber = task.estimatedMinutes;
    } else {
        formHeading.textContent = "New task";

        editingTaskId = null;
    }

    const taskTitleLengthElement = document.querySelector("#task-title-length-message");
    const taskDescriptionLengthElement = document.querySelector("#task-description-length-message");

    if (taskTitleLengthElement) {
        taskTitleLengthElement.textContent = `${titleInput.value.length} / ${titleMaxLength} characters`
    }

    if (taskDescriptionLengthElement) {
        taskDescriptionLengthElement.textContent = `${descriptionInput.value.length} / ${descriptionMaxLength} characters`
    }

    formSection.showModal();
    titleInput.focus();
}

function closeTaskForm(): void {
    const form = document.querySelector<HTMLFormElement>("#task-form");
    const formSection = document.querySelector<HTMLDialogElement>("#task-form-section");

    if (form && formSection) {
        form.reset();
        showFormError("");
        showFormSuccess("");
        formSection.close();
        editingTaskId = null;
    }
}

function renderTasks(taskList: Task[] = tasks): void {
    const taskListElement = document.querySelector("#task-list");

    const emptyState = document.querySelector<HTMLElement>("#empty-state");

    if (!taskListElement || !emptyState) {
        return;
    }

    taskListElement.replaceChildren();

    if (taskList.length === 0 && tasks.length !== 0) {
        emptyState.textContent = "No tasks match your search or filters.";
    }
    emptyState.hidden = taskList.length !== 0;


    taskList.forEach((task) => {
        const taskCard = createTaskCard(task);
        taskListElement.append(taskCard);
    });

    const taskCount = document.querySelector("#task-count");

    if (taskCount) taskCount.textContent = `${getTaskCount(taskList)} tasks`;

    const tasksSaveDate = document.querySelector("#tasks-save-date");
    const savedDate = localStorage.getItem(LAST_SAVED_STORAGE_KEY);

    if (tasksSaveDate) {
        tasksSaveDate.textContent = savedDate !== null ? `Tasks last saved ${new Date(savedDate).toLocaleString("sv-SE")}` : "Tasks have not been saved.";
    }

    if (taskList.length !== 0) {
        const exportButton = document.createElement("a");
        exportButton.classList.add("button");
        exportButton.textContent = "Export tasks";
        exportButton.style = "text-decoration: none;";
        exportButton.addEventListener("click", () => {
            const json = JSON.stringify(tasks);
            const blob = new Blob([json]);
            const objectUrl = URL.createObjectURL(blob);

            exportButton.href = objectUrl;
            exportButton.download = EXPORT_FILE_NAME;

            setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
        });

        taskListElement.append(exportButton);
    }
}

function renderStatistics(): void {
    const totalTasks = getTaskCount();

    const inProgressTasks = getTasksByStatus("in-progress").length;

    const toDoTasks = getTasksByStatus("todo").length;

    const completedTasks = getCompletedTasks().length;

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    setElementText("#total-tasks", String(totalTasks));

    setElementText("#completed-tasks", String(completedTasks));

    setElementText("#in-progress-tasks", String(inProgressTasks));

    setElementText("#todo-tasks", String(toDoTasks));

    setElementText("#completion-rate", `${String(completionRate)}%`);

    const completionProgressElement =
        document.querySelector<HTMLProgressElement>("#completion-progress");

    if (completionProgressElement) {
        completionProgressElement.value = completionRate;
    }
}

function renderApp(): void {
    savePreferences();
    renderTasks(getVisibleTasks());
    renderStatistics();
}

// ========================================
// Event handling
// ========================================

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

function initializeEvents(): void {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
    const sortOrderFilter = document.querySelector<HTMLSelectElement>("#sort-order");
    const resetFiltersButton = document.querySelector<HTMLButtonElement>("#reset-filters-button");
    const fileInput = document.querySelector<HTMLInputElement>("#file-input");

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

    if (fileInput) {
        fileInput.addEventListener("change", async () => {
            try {
                const file = fileInput.files?.[0];
                const json = await file?.text();
                if (!json) return;

                const data = JSON.parse(json);

                if (validateImportedTasks(data)) {
                    const confirmed = confirm("Are you sure you want to replace all tasks with imported tasks?");

                    if (!confirmed) {
                        return;
                    }

                    clearTasks();
                    tasks.push(...data);
                    
                    saveTasks();
                    renderApp();
                }
            } catch (error) {
                console.log("Could not import tasks:", error);
            }
        });
    }

    initializeFormEvents();
}

function validateImportedTasks(data: Task[]): data is Task[] {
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

/*     id: string,
    title: string,
    description?: string,
    priority: Priority,
    status: TaskStatus,
    estimatedMinutes: number,
    spentMinutes: number,
    createdAt: string,
    dueDate?: string
 */
// ========================================
// Application
// ========================================

/* const firstTask = addTask(
    "Learn TypeScript",
    "high",
    60,
    "Practice TypeScript fundamentals"
);

const secondTask = addTask(
    "Practice modern CSS",
    "high",
    90,
    "Practice Flexbox and Grid"
);

addTask("Learn Git", "low", 30);

const fourthTask = addTask(
    "Update portfolio",
    "medium",
    120,
    "Add recent projects to portfolio"
);

if (secondTask) {
    updateTaskStatus(secondTask.id, "in-progress");
    addSpentTime(secondTask.id, 20);
}

if (fourthTask) {
    updateTaskStatus(fourthTask.id, "completed");
} */

tasks.push(...loadTasks());
loadPreferences();
initializeEvents();
renderApp();