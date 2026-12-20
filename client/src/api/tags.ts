import type { Tag, TagsPayload } from "@/hooks/useTags";
import api from "./axiosClient";

export const postTags = async (payload: TagsPayload) =>
    api.post("/api/tags", payload)

export const fetchTags = async (): Promise<Tag[]> =>
    api.get("/api/tags")