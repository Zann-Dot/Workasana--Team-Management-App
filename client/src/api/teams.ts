import api from "./axiosClient";
import type { Teams } from "@/hooks/useTeams";

export const getTeams = async (): Promise<Teams[]> => api.get("/api/teams")

export const getTeam = async (teamId: string): Promise<Teams> => api.get(`/api/teams/${teamId}`)