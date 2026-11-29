import { useEffect } from "react";
import { useSearchParams } from "react-router";

export function useDebounce(searchText: string) {
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        const next = new URLSearchParams(searchParams)
        const timer = setTimeout(() => {
            if (!searchText) next.delete("search")
            else next.set("search", searchText)
            setSearchParams(next, { replace: true })
        }, 400)

        return () => clearTimeout(timer)
    }, [searchText])
}