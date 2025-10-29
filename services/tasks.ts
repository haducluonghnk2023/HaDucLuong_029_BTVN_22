import { Task, TaskFormData, TaskPriority, TaskStatus } from "../types";
import { api } from "./api";

const toBackendPriority = (p: TaskPriority): "HIGH" | "MEDIUM" | "LOW" => {
  switch (p) {
    case TaskPriority.High:
      return "HIGH";
    case TaskPriority.Medium:
      return "MEDIUM";
    case TaskPriority.Low:
      return "LOW";
  }
};

const fromBackendPriority = (p: "HIGH" | "MEDIUM" | "LOW"): TaskPriority => {
  switch (p) {
    case "HIGH":
      return TaskPriority.High;
    case "MEDIUM":
      return TaskPriority.Medium;
    case "LOW":
      return TaskPriority.Low;
  }
};

const fromBackendStatus = (s: "PENDING" | "COMPLETED"): TaskStatus =>
  s === "COMPLETED" ? TaskStatus.Completed : TaskStatus.Pending;

const toBackendStatus = (s: TaskStatus): "PENDING" | "COMPLETED" =>
  s === TaskStatus.Completed ? "COMPLETED" : "PENDING";

type BackendTask = {
  id: number;
  name: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  status: "PENDING" | "COMPLETED";
  description: string | null;
};

const mapFromBackend = (t: BackendTask): Task => ({
  id: String(t.id),
  name: t.name,
  priority: fromBackendPriority(t.priority),
  status: fromBackendStatus(t.status),
  description: t.description ?? "",
});

export const taskService = {
  list: async (): Promise<Task[]> => {
    const items = await api.get<BackendTask[]>("/tasks");
    return items.map(mapFromBackend);
  },
  get: async (id: string): Promise<Task> => {
    const item = await api.get<BackendTask>(`/tasks/${id}`);
    return mapFromBackend(item);
  },
  create: async (data: TaskFormData): Promise<Task> => {
    const payload = {
      name: data.name,
      priority: toBackendPriority(data.priority),
      description: data.description || "",
    };
    const created = await api.post<BackendTask>("/tasks", payload);
    return mapFromBackend(created);
  },
  update: async (id: string, data: TaskFormData, currentStatus?: TaskStatus): Promise<Task> => {
    const payload: any = {
      name: data.name,
      priority: toBackendPriority(data.priority),
      description: data.description || "",
    };
    // Include status if provided (to avoid backend validation error)
    if (currentStatus) {
      payload.status = toBackendStatus(currentStatus);
    }
    const updated = await api.put<BackendTask>(`/tasks/${id}`, payload);
    return mapFromBackend(updated);
  },
  updateStatus: async (id: string, status: TaskStatus): Promise<Task> => {
    const updated = await api.patch<BackendTask>(`/tasks/${id}/status`, {
      status: toBackendStatus(status),
    });
    return mapFromBackend(updated);
  },
  remove: async (id: string): Promise<void> => {
    await api.delete<void>(`/tasks/${id}`);
  },
};


