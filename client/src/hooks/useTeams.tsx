import { getTeam, getTeams } from "@/api/teams";
import { useQuery } from "@tanstack/react-query";

export interface Teams {
    _id: string,
    name: string,
}

export function useTeams() {
    return useQuery({
        queryKey: ["teams"],
        queryFn: getTeams
    })
}

export function useTeam(teamId: string) {
    return useQuery({
        queryFn: () => getTeam(teamId),
        queryKey: ["team", teamId]
    })
}