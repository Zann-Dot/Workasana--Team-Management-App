import type { Login, Signup, Users } from "@/hooks/useUser"
import api from "./axiosClient"

export async function loginAuth(payload: Login) {
    return await api.post("/api/auth/login", payload)
}

export async function resetPassword(passwordConfig: Login) {
    return await api.put("/api/auth/reset-password", passwordConfig)
}

export async function signup(payload: Signup) {
    return await api.post("/api/auth/signup", payload)
}

export const getUsers = async (): Promise<Users[]> =>
    await api.get("/api/users")

export const getUsersForProject = async (
    projectId?: string
): Promise<Users[]> => api.get(`/api/users/projects/${projectId}`)

export const getUsersForTeam = async (teamId?: string): Promise<Users[]> =>
    api.get(`/api/users/teams/${teamId}`)

export const fetchUser = async (): Promise<Users> =>
    api.get(`/api/auth/user`)

export const updateUserDetails = async (payload: Record<any, string>) =>
    api.put("/api/auth/user", payload)

export const logout = async (): Promise<{ success: boolean, message: string }> =>
    api.post("/api/auth/logout")