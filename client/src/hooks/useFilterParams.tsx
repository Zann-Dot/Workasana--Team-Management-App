import { useCallback, useEffect, useMemo } from "react"
import { useSearchParams } from "react-router"

export function useFilterParams<T extends Record<string, string | undefined>>(
    defaults: T
) {
    const [searchParams, setSearchParams] = useSearchParams()

    const filters = useMemo(() => {
        const result = { ...defaults }
            ; (Object.keys(defaults) as Array<keyof T>).forEach((key) => {
                const value = searchParams.get(String(key))
                if (value !== null && value !== "") {
                    result[key] = value as T[keyof T]
                }
            })
        return result
    }, [searchParams, defaults])

    useEffect(() => {
        const next = new URLSearchParams(searchParams)
        let changed = false
            ; (Object.keys(filters) as Array<keyof T>).forEach((key) => {
                const value = filters[key]

                if (!value || value === "all") {
                    if (next.has(String(key))) {
                        next.delete(String(key))
                        changed = true
                    }
                } else if (next.get(String(key)) !== value) {
                    next.set(String(key), value)
                    changed = true
                }
            })

        if (changed) setSearchParams(next, { replace: true })
    }, [setSearchParams, filters, searchParams])

    const setFilters = useCallback(
        (
            keyOrUpdates: string | Record<string, string | undefined>,
            value?: string | undefined
        ) => {
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev)
                const updates =
                    typeof keyOrUpdates === "string"
                        ? { [keyOrUpdates]: value }
                        : keyOrUpdates

                Object.entries(updates).forEach(([k, v]) => {
                    if (!v || v === "all") next.delete(k)
                    else next.set(k, v)
                })
                return next
            })
        },
        [setSearchParams]
    )

    const resetFilter = useCallback(() => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
                ; (Object.keys(defaults) as Array<keyof T>).forEach((key) =>
                    next.delete(String(key))
                )
            return next
        })
    }, [setSearchParams, defaults])

    return { filters, searchParams, setFilters, resetFilter }
}
