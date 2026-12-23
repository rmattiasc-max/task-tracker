export type Priority = "low" | "medium" | "high";

export type TaskStatus = "todo" | "in-progress" | "completed";

export type Task = {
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

export type TaskFilter = (task: Task) => boolean;

export interface UserPreferences {
    search: string;
    status: string;
    priority: string;
    sort: string;
}

export interface Todo {
    userId: number;
    id: number;
    title: string,
    completed: boolean
  }