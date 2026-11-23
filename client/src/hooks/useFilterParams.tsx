import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router"

export function useFilterParams<T extends Record<string, string | undefined>>(
    defaults: T
) {
    const [searchParams, setSearchParams] = useSearchParams()

    const filters = useMemo(() => {
        const result = { ...defaults };
        (Object.keys(defaults) as Array<keyof T>).forEach((key) => {
            const value = searchParams.get(String(key))
            if (value !== null && value !== "") result[key] = value as T[keyof T]
        });
        return result;
    }, [searchParams, defaults])


    const setFilters = useCallback((key: string, value: string | undefined) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            if (!value) next.delete(String(key))
            else next.set(String(key), value)
            return next
        })
    }, [searchParams])

    const resetFilter = () => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            (Object.keys(defaults) as Array<keyof T>).forEach((key) =>
                next.delete(String(key))
            );
            return next;
        })
    }

    return { filters, searchParams, setFilters, resetFilter }
}
