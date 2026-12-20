import { fetchTags, postTags } from "@/api/tags"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export type Tag = {
    name: string,
    _id?: string
}
export type TagsPayload = Tag[]

export function useUpdateTag() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: postTags,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["tags"] })
        },
        onError: (error) => { throw error.message }
    })
}

export function useTags() {
    return useQuery({
        queryKey: ["tags"],
        queryFn: fetchTags
    })
}