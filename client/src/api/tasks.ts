import type { TaskResponse, TaskPayload, Tasks } from "@/hooks/useTasks"
import api from "./axiosClient"

export const fetchTasks = async (queryParams: string): Promise<TaskResponse> =>
    api.get(`/api/tasks?limit=7${queryParams ? "&" : ""}${queryParams}`)

export const mutateTask = async (payload: TaskPayload, taskId?: string) =>
    api.post(`/api/tasks${taskId ? `?id=${taskId}` : ""}`, payload)

export const fetchTask = async (taskId: string): Promise<Tasks> =>
    api.get(`/api/tasks/${taskId}`)