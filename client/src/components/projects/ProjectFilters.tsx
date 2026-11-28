import {
   ArrowDownIcon,
   ArrowUpIcon,
   CircleDashedIcon,
   FunnelIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

const STATUS_FILTERS = [
   { value: "all", label: "All Statuses" },
   { value: "inprogress", label: "In Progress" },
   { value: "inreview", label: "In Review" },
   { value: "completed", label: "Completed" },
]

const PRIORITY_FILTERS = [
   { value: "all", label: "All Priorities" },
   { value: "high", label: "High" },
   { value: "medium", label: "Medium" },
   { value: "low", label: "Low" },
]

const SORT_OPTIONS = [
   { value: "asc", label: "Due Date — Soonest first" },
   { value: "desc", label: "Due Date — Farthest first" },
]

const PRIORITY_DOT: Record<string, string> = {
   high: "bg-destructive",
   medium: "bg-amber-500",
   low: "bg-emerald-500",
}

export interface ProjectFiltersProps {
   setFilters: (key: string, value: string | undefined) => void
   resetFilter: () => void
   searchParams: URLSearchParams
}

export default function ProjectFilters({
   setFilters,
   resetFilter,
   searchParams,
}: ProjectFiltersProps) {
   return (
      <Card className="sticky top-20 h-fit w-full shrink-0 lg:w-64">
         <CardHeader className="border-b pb-4">
            <div className="flex items-center gap-2">
               <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
                  <FunnelIcon weight="duotone" className="size-4 text-primary dark:text-blue-500/85" />
               </div>
               <div>

                  <CardTitle className="text-sm">Filters</CardTitle>
                  <CardDescription className="text-xs">
                     Narrow down your projects
                  </CardDescription>
               </div>
            </div>
         </CardHeader>
         <CardContent className="flex flex-col gap-5 pt-4">
            <div className="flex flex-col gap-1.5">
               <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Status
               </span>
               <div className="flex flex-col gap-1">
                  {STATUS_FILTERS.map((sf) => {
                     const activeStatus = searchParams.get("status") || "all"
                     return (
                        <button
                           key={sf.value}
                           type="button"
                           onClick={() => setFilters("status", sf.value)}
                           className={cn(
                              "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                              activeStatus === sf.value
                                 ? "bg-primary/10 text-primary dark:text-blue-500/85"
                                 : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                           )}
                        >
                           {sf.value !== "all" && (
                              <span
                                 className={cn(
                                    "size-2 rounded-full",
                                    sf.value === "inprogress" && "bg-amber-500",
                                    sf.value === "inreview" && "bg-primary",
                                    sf.value === "completed" && "bg-emerald-500"
                                 )}
                              />
                           )}
                           {sf.value === "all" && (
                              <CircleDashedIcon
                                 weight="bold"
                                 className="size-3 text-muted-foreground"
                              />
                           )}
                           {sf.label}
                        </button>
                     )
                  })}
               </div>
            </div>

            <Separator />

            <div className="flex flex-col gap-1.5">
               <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Priority
               </span>
               <div className="flex flex-col gap-1">
                  {PRIORITY_FILTERS.map((pf) => {
                     const activePriority = searchParams.get("priority") || "all"
                     return (
                        <button
                           key={pf.value}
                           type="button"
                           onClick={() => setFilters("priority", pf.value)}
                           className={cn(
                              "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                              activePriority === pf.value
                                 ? "bg-primary/10 text-primary dark:text-blue-500/85"
                                 : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                           )}
                        >
                           {pf.value !== "all" && (
                              <span
                                 className={cn(
                                    "size-2 rounded-full",
                                    PRIORITY_DOT[pf.value]
                                 )}
                              />
                           )}
                           {pf.value === "all" && (
                              <CircleDashedIcon
                                 weight="bold"
                                 className="size-3 text-muted-foreground"
                              />
                           )}
                           {pf.label}
                        </button>
                     )
                  })}
               </div>
            </div>

            <Separator />

            <div className="flex flex-col gap-1.5">
               <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Sort By
               </span>
               <div className="flex flex-col gap-1">
                  {SORT_OPTIONS.map((so) => (
                     <button
                        key={so.value}
                        type="button"
                        onClick={() => setFilters("sortByDueDate", so.value)}
                        className={cn(
                           "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                           searchParams.has("sortByDueDate", so.value)
                              ? "bg-primary/10 text-primary dark:text-blue-500/85"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        )}
                     >
                        {so.value === "due-asc" ? (
                           <ArrowUpIcon weight="bold" className="size-3" />
                        ) : (
                           <ArrowDownIcon weight="bold" className="size-3" />
                        )}
                        {so.label}
                     </button>
                  ))}
               </div>
            </div>

            <Separator />

            <Button
               variant="ghost"
               size="sm"
               type="button"
               className="text-xs text-muted-foreground"
               onClick={resetFilter}
            >
               Reset All Filters
            </Button>
         </CardContent>
      </Card>
   )
}
