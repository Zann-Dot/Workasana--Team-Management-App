import type { TaskResponse, TaskPayload } from "@/hooks/useTasks"
import api from "./axiosClient"

export const fetchTasks = async (queryParams: string): Promise<TaskResponse> =>
    api.get(`/api/tasks?limit=7${queryParams ? "&" : ""}${queryParams}`)

export const postTask = async (payload: TaskPayload) =>
    api.post("/api/tasks", payload)
