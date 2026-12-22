import type { Task, TaskStatus } from '../models/types.js'
import { getTasks, updateTaskStatus, addSpentTime, removeTask, searchTasks, getTasksByStatus, getCompletedTasks, getSortedTasks, getTasksSortedByPriority, getTaskCount } from '../features/tasks.js';
import { LAST_SAVED_STORAGE_KEY } from '../services/storage.js';
import { titleMaxLength, descriptionMaxLength } from '../utils/validation.js';
import { setElementText, getPriorityLabel, getStatusLabel } from '../utils/utils.js';
import { createBackupExportButton } from '../services/backup.js';
import { savePreferences } from '../services/preferences.js'

let editingTaskId: string | null = null;

export function getEditingTaskId(): string | null {
    return editingTaskId;
}

export function showFormError(message: string): void {
    const errorElement = document.querySelector("#form-error");

    if (errorElement) {
        errorElement.textContent = message;
    }
}

export function showFormSuccess(message: string): void {
    const successElement = document.querySelector("#form-success");

    if (successElement) {
        successElement.textContent = message;
    }
}

export function openTaskForm(task?: Task): void {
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

export function closeTaskForm(): void {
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

function renderTasks(taskList: Task[] = getTasks()): void {
    const taskListElement = document.querySelector("#task-list");

    const emptyState = document.querySelector<HTMLElement>("#empty-state");

    if (!taskListElement || !emptyState) {
        return;
    }

    taskListElement.replaceChildren();

    if (taskList.length === 0 && getTasks().length !== 0) {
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
        const exportButton = createBackupExportButton(taskList);
    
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

function getVisibleTasks(): Task[] {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");
    const sortOrderDropdown = document.querySelector<HTMLSelectElement>("#sort-order");

    const query = searchInput?.value ?? "";
    const status = statusFilter?.value ?? "all";
    const priority = priorityFilter?.value ?? "all";
    const sortOrder = sortOrderDropdown?.value ?? "default";

    let visibleTasks: Task[] = searchTasks(query);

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

export function renderApp(): void {
    savePreferences();
    renderTasks(getVisibleTasks());
    renderStatistics();
}