import { fetchTask, fetchTasks, mutateTask } from "@/api/tasks"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { Users } from "./useUser"
import { toast } from "@/components/ui/toast"
import type { Projects } from "./useProjects"
import type { Teams } from "./useTeams"

export interface TaskPayload {
    name: string
    project: string
    team: string
    owners: string[]
    priority: string
    status: string
    timeToComplete: string | number
    tags: string[]
}

export interface Tasks {
    _id?: string
    name: string
    status: string
    priority: string
    tags: string[]
    team: Teams
    project: Projects
    owners: Users[]
    timeToComplete: number | string
    dueDate?: Date
    createdAt?: Date
    updatedAt?: Date
    completedAt?: Date
}

export interface TaskResponse {
    currentPage: number
    tasks: Tasks[]
    totalPages: number
    totalTasks: number
}

export interface MutateFunctionPayload {
    payload: TaskPayload
    taskId?: string
}

export function useGetTasks(queryParams: string = "") {
    return useQuery<TaskResponse>({
        queryFn: () => fetchTasks(queryParams),
        queryKey: ["tasks", { queryParams }],
    })
}

export function useTask(taskId: string = "") {
    return useQuery({
        queryFn: () => fetchTask(taskId),
        queryKey: ["task", taskId],
        enabled: Boolean(taskId),
    })
}
const queryKeys = [
    "tasks",
    "dashboardStats",
    "upcomingDeadlines",
    "overdues",
    "lastWeekReport",
    "pendingTasksReport",
    "tasksClosedByTeams",
    "tasksClosedByProjects",
    "tasksClosedByUsers"
]

export function useMutateTask() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ payload, taskId }: MutateFunctionPayload) =>
            mutateTask(payload, taskId),

        onSuccess: (data: any, { payload, taskId }) => {
            toast.add({
                title: data?.message,
                id: "success",
                timeout: 2500,
                type: "success",
            })
            if (taskId) queryClient.invalidateQueries({ queryKey: ["task", taskId] })
            queryKeys.forEach(key => {
                queryClient.invalidateQueries({ queryKey: [key] })
            })
        },

        onError: (error) => {
            console.error(error.message)
            toast.add({
                title: error.message,
                id: "error",
                timeout: 2500,
                priority: "high",
                type: "error",
            })
        },
    })
}
