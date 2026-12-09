import api from "./axiosClient"
import type {
    DashboardStats,
    Overdue,
    UpcomingDeadline,
} from "@/hooks/useReports"

export async function getDashboardStats(): Promise<DashboardStats> {
    return api.get("/api/reports/dashboard")
}

export async function getUpcomingDeadline(): Promise<UpcomingDeadline[]> {
    return api.get("/api/reports/upcoming-deadlines")
}

export async function getOverdues(): Promise<Overdue[]> {
    return api.get("/api/reports/overdues")
}

export const getLastWeekReport = async (): Promise<{
    date: string
    count: number
}[]> => api.get("/api/reports/last-week")

export const getPendingTasksReport = async (): Promise<{
    totalDaysPending: number
    pendingTasksCount: number
}> => api.get("/api/reports/pending")

export const getTasksClosedByTeams = async (): Promise<{
    teamId: string
    team: string
    tasksClosed: string
}[]> => api.get("/api/reports/closed-by-team")

export const getTasksClosedByProjects = async (): Promise<{
    projectId: string
    project: string
    tasksClosed: string
}[]> => api.get("/api/reports/closed-by-project")

export const getTasksClosedByUsers = async (): Promise<{
    ownerId: string
    name: string
    email: string
    tasksClosed: string
}[]> => api.get("/api/reports/closed-by-owner")
