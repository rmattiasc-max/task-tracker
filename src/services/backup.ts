import { type Task } from '../models/types.js';
import { saveTasks } from './storage.js';
import { renderApp } from '../ui/render.js';
import { clearTasks, getTasks } from '../features/tasks.js';
import { validateImportedTasks } from '../utils/validation.js';

const EXPORT_FILE_NAME = "task-tracker-backup.json";

export function createBackupExportButton(tasks: Task[]): HTMLAnchorElement {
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
    return exportButton;
}

export function addFileInputEventListener() {
    const fileInput = document.querySelector<HTMLInputElement>("#file-input");
    if (!fileInput) {
        return;
    }
    fileInput.addEventListener("click", async  () => {
        try {
            const file = fileInput.files?.[0];
            const json = await file?.text();
            if(!json) return;

            const data = JSON.parse(json);

            if(validateImportedTasks(data)) {
                const confirmed = confirm("Are you sure you want to replace all tasks with imported tasks?");

                if (!confirmed) {
                    return;
                }

                clearTasks();
                getTasks().push(...data);

                saveTasks();
                renderApp();
            }
        } catch (error) {
            console.log("Could not import tasks:", error);
        }
    });
}