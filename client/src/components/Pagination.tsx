import { Separator } from "@base-ui/react"
import { Button } from "./ui/button"
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react"

interface PaginationProps {
    currentPage: number,
    totalPages: number,
    prevPage: number,
    setFilters: (key: string, value: string | undefined) => void
    isPlaceholderData: boolean
}
export default function Pagination({
    currentPage,
    totalPages,
    prevPage,
    setFilters,
    isPlaceholderData,
}: PaginationProps) {
    return (
        <div>
            <Separator className="my-4" />
            <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                    Page {currentPage} of {totalPages}
                </span>
                <div className="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        disabled={prevPage <= 1}
                        onClick={() => {
                            setFilters("page", String(Math.max(prevPage - 1, 1)))
                        }}
                        className="h-8 gap-1 px-2.5 text-xs"
                    >
                        <CaretLeftIcon weight="bold" className="size-3.5" />
                        Previous
                    </Button>

                    <Button size="sm" type="button" className="size-8 p-0 text-xs">
                        {currentPage}
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        disabled={isPlaceholderData || prevPage >= totalPages}
                        onClick={() => {
                            if (!isPlaceholderData && prevPage < totalPages)
                                setFilters("page", String(prevPage + 1))
                        }}
                        className="h-8 gap-1 px-2.5 text-xs"
                    >
                        Next
                        <CaretRightIcon weight="bold" className="size-3.5" />
                    </Button>
                </div>
            </div>
        </div>
    )
}
