import type { TaskResponse, TaskPayload, Tasks } from "@/hooks/useTasks"
import api from "./axiosClient"

export const fetchTasks = async (queryParams: string): Promise<TaskResponse> =>
    api.get(`/api/tasks?limit=7${queryParams ? "&" : ""}${queryParams}`)

export const postTask = async (payload: TaskPayload) =>
    api.post("/api/tasks", payload)

export const fetchTask = async (taskId: string): Promise<Tasks> =>
    api.get(`/api/tasks/${taskId}`)