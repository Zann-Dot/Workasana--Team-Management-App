import { fetchTeamMembers, getTeam, getTeams, mutateTeam } from "@/api/teams"
import { toast } from "@/components/ui/toast"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { Users } from "./useUser"

export interface Teams {
    _id: string
    name: string
    description?: string
    members: Users[]
}

export interface TeamPayload {
    name: string
    description?: string
}

export function useTeams() {
    return useQuery({
        queryKey: ["teams"],
        queryFn: getTeams,
    })
}

export function useTeam(teamId?: string) {
    return useQuery({
        queryFn: () => getTeam(teamId),
        queryKey: ["team", teamId],
        enabled: Boolean(teamId)
    })
}

export function useMutateTeam() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({
            payload,
            teamId,
        }: {
            payload: TeamPayload | Record<any, any>
            teamId?: string
            userId?: string
        }) => mutateTeam(payload, teamId),

        onSuccess: (data: any, { payload, teamId, userId }) => {
            if (teamId) queryClient.invalidateQueries({ queryKey: ["team", teamId] })
            if (userId) queryClient.invalidateQueries({ queryKey: ["user", userId] })
            queryClient.invalidateQueries({ queryKey: ["teams"] })
            toast.add({
                title: data?.message,
                id: "success",
                timeout: 2500,
                type: "success",
            })
        },

        onError: (err) => {
            console.error(err.message)
            toast.add({
                title: err.message,
                id: "error",
                timeout: 2500,
                priority: "high",
                type: "error",
            })
        },
    })
}

export function useTeamMembers() {
    return useQuery({
        queryKey: ["teamMembers"],
        queryFn: fetchTeamMembers
    })
}