import {
   ArrowDownIcon,
   ArrowUpIcon,
   CircleDashedIcon,
   FunnelIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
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
   { value: "todo", label: "To Do" },
   { value: "inprogress", label: "In Progress" },
   { value: "completed", label: "Completed" },
   { value: "blocked", label: "Blocked" },
]

const PRIORITY_FILTERS = [
   { value: "all", label: "All Priorities" },
   { value: "high", label: "High" },
   { value: "medium", label: "Medium" },
   { value: "low", label: "Low" },
]

const TEAM_FILTERS = [
   { value: "all", label: "All Teams" },
   { value: "design", label: "Design" },
   { value: "development", label: "Development" },
   { value: "marketing", label: "Marketing" },
   { value: "finance", label: "Finance" },
   { value: "sales", label: "Sales" },
]

const OWNER_FILTERS = [
   { value: "all", label: "All Owners", initials: null },
   { value: "alex", label: "Alex Johnson", initials: "AJ" },
   { value: "sarah", label: "Sarah Kim", initials: "SK" },
   { value: "liam", label: "Liam Miller", initials: "LM" },
   { value: "rachel", label: "Rachel Kumar", initials: "RK" },
   { value: "paul", label: "Paul Nygard", initials: "PN" },
]

const TAG_OPTIONS = ["Urgent", "Bug", "Feature", "Design", "Dev", "Backend"]

const SORT_OPTIONS = [
   { value: "priority-high", label: "Priority — High to Low", dir: "down" },
   { value: "priority-low", label: "Priority — Low to High", dir: "up" },
   { value: "ttc-asc", label: "Time to Complete — Shortest", dir: "up" },
   { value: "ttc-desc", label: "Time to Complete — Farthest", dir: "down" },
]


const PRIORITY_DOT: Record<string, string> = {
   high: "bg-destructive",
   medium: "bg-amber-500",
   low: "bg-emerald-500",
}

const STATUS_DOT: Record<string, string> = {
   todo: "bg-muted-foreground",
   inprogress: "bg-amber-500",
   completed: "bg-emerald-500",
   blocked: "bg-destructive",
}

export default function TaskFilters() {
   const activeStatus = "all"
   const activePriority = "all"
   const activeTeam = "all"
   const activeOwner = "all"
   const activeSort = "priority-high"
   const activeTags: string[] = []

   return (
      <Card className="sticky top-20 h-fit w-full shrink-0 lg:w-64">
         <CardHeader className="border-b pb-4">
            <div className="flex items-center gap-2">
               <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
                  <FunnelIcon
                     weight="duotone"
                     className="size-4 text-primary dark:text-blue-500/85"
                  />
               </div>
               <div>
                  <CardTitle className="text-sm">Filters</CardTitle>
                  <CardDescription className="text-xs">
                     Narrow down your tasks
                  </CardDescription>
               </div>
            </div>
         </CardHeader>

         <CardContent className="flex flex-col gap-5 pt-4">

            <FilterSection label="Status">
               {STATUS_FILTERS.map((sf) => (
                  <FilterButton
                     key={sf.value}
                     active={activeStatus === sf.value}
                  >
                     {sf.value === "all" ? (
                        <CircleDashedIcon
                           weight="bold"
                           className="size-3 text-muted-foreground"
                        />
                     ) : (
                        <span
                           className={cn(
                              "size-2 rounded-full",
                              STATUS_DOT[sf.value]
                           )}
                        />
                     )}
                     {sf.label}
                  </FilterButton>
               ))}
            </FilterSection>

            <Separator />


            <FilterSection label="Priority">
               {PRIORITY_FILTERS.map((pf) => (
                  <FilterButton
                     key={pf.value}
                     active={activePriority === pf.value}
                  >
                     {pf.value === "all" ? (
                        <CircleDashedIcon
                           weight="bold"
                           className="size-3 text-muted-foreground"
                        />
                     ) : (
                        <span
                           className={cn(
                              "size-2 rounded-full",
                              PRIORITY_DOT[pf.value]
                           )}
                        />
                     )}
                     {pf.label}
                  </FilterButton>
               ))}
            </FilterSection>

            <Separator />


            <FilterSection label="Team">
               {TEAM_FILTERS.map((tf) => (
                  <FilterButton
                     key={tf.value}
                     active={activeTeam === tf.value}
                  >
                     {tf.value === "all" ? (
                        <CircleDashedIcon
                           weight="bold"
                           className="size-3 text-muted-foreground"
                        />
                     ) : (
                        <span className="size-1.5 rounded-full bg-primary/60" />
                     )}
                     {tf.label}
                  </FilterButton>
               ))}
            </FilterSection>

            <Separator />


            <FilterSection label="Owner">
               {OWNER_FILTERS.map((of) => (
                  <FilterButton
                     key={of.value}
                     active={activeOwner === of.value}
                  >
                     {of.initials ? (
                        <Avatar className="size-4">
                           <AvatarFallback className="text-[8px] font-bold">
                              {of.initials}
                           </AvatarFallback>
                        </Avatar>
                     ) : (
                        <CircleDashedIcon
                           weight="bold"
                           className="size-3 text-muted-foreground"
                        />
                     )}
                     {of.label}
                  </FilterButton>
               ))}
            </FilterSection>

            <Separator />


            <FilterSection label="Tags">
               <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {TAG_OPTIONS.map((tag) => (
                     <Badge
                        key={tag}
                        variant={
                           activeTags.includes(tag) ? "default" : "secondary"
                        }
                        className={cn(
                           "cursor-pointer select-none text-[10px] transition-colors",
                           activeTags.includes(tag)
                              ? "bg-primary/20 text-primary hover:bg-primary/30 dark:text-blue-400"
                              : "hover:bg-muted"
                        )}
                     >
                        {tag}
                     </Badge>
                  ))}
               </div>
            </FilterSection>

            <Separator />


            <FilterSection label="Sort By">
               {SORT_OPTIONS.map((so) => (
                  <FilterButton
                     key={so.value}
                     active={activeSort === so.value}
                  >
                     {so.dir === "up" ? (
                        <ArrowUpIcon weight="bold" className="size-3" />
                     ) : (
                        <ArrowDownIcon weight="bold" className="size-3" />
                     )}
                     {so.label}
                  </FilterButton>
               ))}
            </FilterSection>

            <Separator />

            <Button
               variant="ghost"
               size="sm"
               type="button"
               className="text-xs text-muted-foreground"
            >
               Reset All Filters
            </Button>
         </CardContent>
      </Card>
   )
}


function FilterSection({
   label,
   children,
}: {
   label: string
   children: React.ReactNode
}) {
   return (
      <div className="flex flex-col gap-1.5">
         <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {label}
         </span>
         <div className="flex flex-col gap-1">{children}</div>
      </div>
   )
}

function FilterButton({
   active,
   children,
}: {
   active: boolean
   children: React.ReactNode
}) {
   return (
      <button
         type="button"
         className={cn(
            "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
            active
               ? "bg-primary/10 text-primary dark:text-blue-500/85"
               : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
         )}
      >
         {children}
      </button>
   )
}
