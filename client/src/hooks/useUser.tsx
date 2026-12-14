import {
    fetchUser,
    getUsers,
    getUsersForProject,
    getUsersForTeam,
    loginAuth,
    logout,
    resetPassword,
    signup,
    updateUserDetails,
} from "@/api/user"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { Teams } from "./useTeams"
import { toast } from "@/components/ui/toast"
export type Login = {
    email: string
    password: string
}

export type Signup = {
    name?: string
    email: string
    password: string
    team: string
}

export interface Users {
    _id: string
    name: string
    email: string
    team: Teams
    password: string
    createdAt: string
    updatedAt: string
}

export function useLoginAuth() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: loginAuth,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["user"] })
        },
        onError: (err) => console.error(err.message),
    })
}

export function useResetPassword() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: resetPassword,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["user"] })
        },
        onError: (err) => console.error(err.message),
    })
}

export function useSignup() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: signup,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["users"] })
        },
        onError: (err) => console.error(err.message),
    })
}

export function useGetUsers() {
    return useQuery({
        queryFn: getUsers,
        queryKey: ["users"],
    })
}

export function useGetUser() {
    return useQuery({
        queryFn: fetchUser,
        queryKey: ["user"],
    })
}

export function useGetUsersForTeam(teamId?: string) {
    return useQuery({
        queryFn: () => getUsersForTeam(teamId),
        queryKey: ["users", "team-users", teamId],
    })
}

export function useGetUsersForProject(projectId?: string) {
    return useQuery({
        queryFn: () => getUsersForProject(projectId),
        queryKey: ["users", "project-users", projectId],
    })
}

export function useModifyUser(userId: string = "") {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: updateUserDetails,
        onSuccess: (data: any) => {
            queryClient.invalidateQueries({ queryKey: ["user"] })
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

export function useLogout() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: logout,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["user"] })
        },
        onError: (err) => {
            console.error(err.message)
            toast.add({
                title: "Something went wrong!",
                type: "error",
                id: "error",
                timeout: 2500,
                priority: "high",
            })
        },
    })
}