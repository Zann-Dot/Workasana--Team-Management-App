import { deleteProject, fetchProject, fetchProjects, postProject } from "@/api/projects"
import { toast } from "@/components/ui/toast"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export interface ProjectPayload {
    name: string
    teamId: string
    status: string
    dueOn: Date | undefined
    priority: string
    description?: string
}

export interface Projects {
    completedAt?: Date
    createdAt: Date
    updatedAt: Date
    dueOn: Date
    name: string
    priority: "low" | "medium" | "high"
    status: string
    teamId: {
        _id: string
        name: string
        updatedAt: string
    }
    __v: number
    _id: string
    description?: string
}

export interface ProjectResponse {
    currentPage: number
    projects: Projects[]
    totalPages: number
    totalProjects: number
}

export function useMutateProject() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({
            payload,
            projectId,
        }: {
            payload: ProjectPayload
            projectId?: string
        }) => postProject(payload, projectId),

        onSuccess: (data: any, { payload, projectId }) => {
            queryClient.invalidateQueries({ queryKey: ["projects"] })
            queryClient.invalidateQueries({ queryKey: ["dashboardStats"] })
            if (projectId) queryClient.invalidateQueries({ queryKey: ["project", projectId] })
            toast.add({
                title: data.message,
                id: "success",
                timeout: 2500,
                type: "success",
            })
        },

        onError: (error) => {
            console.error(error.message)
            toast.add({
                title: error.message,
                id: "error",
                timeout: 2500,
                type: "error",
            })
        },
    })
}

export function useProjects(queryParams: string = "") {
    return useQuery<ProjectResponse>({
        queryFn: () => fetchProjects(queryParams),
        queryKey: ["projects", queryParams],
        placeholderData: (previous) => previous,
    })
}

export function useProject(projectId?: string) {
    return useQuery({
        queryFn: () => fetchProject(projectId),
        queryKey: ["project", projectId],
        enabled: Boolean(projectId)
    })
}

export function useDeleteProject() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: deleteProject,
        onSuccess: (data: any) => {
            queryClient.invalidateQueries({ queryKey: ["projects"] })
            queryClient.invalidateQueries({ queryKey: ["dashboardStats"] })

            toast.add({
                title: data.message,
                id: "success",
                timeout: 2500,
            })
        },
        onError: (error) => {
            console.error(error.message)
            toast.add({
                title: error.message,
                id: "error",
                timeout: 2500,
            })
        }
    })
}