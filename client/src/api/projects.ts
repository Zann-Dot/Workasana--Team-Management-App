import type { ProjectPayload, ProjectResponse, Projects } from "@/hooks/useProjects"
import api from "./axiosClient"

export const postProject = async (payload: ProjectPayload, projectId?: string) =>
    api.post(`/api/projects${projectId ? "?projectId=" : ""}${projectId}`, payload)

export const fetchProjects = async (queryParams: string): Promise<ProjectResponse> =>
    api.get(`/api/projects?limit=7${queryParams ? "&" : ""}${queryParams}`)

export const fetchProject = async (projectId?: string): Promise<Projects> =>
    api.get(`/api/projects/${projectId}`)

export const deleteProject = async (projectId: string) =>
    api.delete(`/api/projects/${projectId}`)