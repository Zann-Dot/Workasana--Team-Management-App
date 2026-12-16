import api from "./axiosClient"
import type { TeamPayload, Teams } from "@/hooks/useTeams"

export const getTeams = async (): Promise<Teams[]> => api.get("/api/teams")

export const getTeam = async (teamId?: string): Promise<Teams> =>
    api.get(`/api/teams/${teamId}`)

export const mutateTeam = async (payload: TeamPayload | Record<any, any>, teamId?: string) =>
    api.post(`/api/teams${teamId ? `?teamId=${teamId}` : ""}`, payload)

export const fetchTeamMembers = async (): Promise<{ member: string, teams: string[] }[]> =>
    api.get("/api/teams/members")