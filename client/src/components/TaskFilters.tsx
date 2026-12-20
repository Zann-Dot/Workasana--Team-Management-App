import {
   ArrowDownIcon,
   ArrowUpIcon,
   CircleDashedIcon,
   FunnelIcon,
   WarningCircleIcon,
   XIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
   Card,
   CardContent,
   CardDescription,
   CardFooter,
   CardHeader,
   CardTitle,
} from "@/components/ui/card"
import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import type { TaskQueriesType } from "@/pages/ProjectView"
import { useGetUsers, useGetUsersForProject } from "@/hooks/useUser"
import { useTeam, useTeams } from "@/hooks/useTeams"
import { Badge } from "./ui/badge"
import { useProjects } from "@/hooks/useProjects"
import { useTags } from "@/hooks/useTags"
import { Skeleton } from "./ui/skeleton"

const STATUS_FILTERS = [
   { value: "all", label: "All Statuses" },
   { value: "todo", label: "To Do" },
   { value: "inprogress", label: "In Progress" },
   { value: "completed", label: "Completed" },
   { value: "blocked", label: "Blocked" },
]

const SORT_OPTIONS = [
   {
      option: "priority",
      value: "asc",
      label: "Priority — High to Low",
      dir: "down",
   },
   {
      option: "priority",
      value: "desc",
      label: "Priority — Low to High",
      dir: "up",
   },
   {
      option: "ttc",
      value: "asc",
      label: "Time to Complete — Shortest",
      dir: "down",
   },
   {
      option: "ttc",
      value: "desc",
      label: "Time to Complete — Farthest",
      dir: "up",
   },
]

const STATUS_DOT: Record<string, string> = {
   todo: "bg-muted-foreground",
   inprogress: "bg-amber-500",
   completed: "bg-emerald-500",
   blocked: "bg-destructive",
}

interface TaskFiltersProps {
   view: "PROJECTS" | "TEAMS" | "TASKS"
   setFilters: (
      keyOrUpdates: string | Record<string, string | undefined>,
      value?: string | undefined
   ) => void
   filters: TaskQueriesType
   resetFilter: () => void
}

export default function TaskFilters({
   view,
   setFilters,
   filters,
   resetFilter,
}: TaskFiltersProps) {
   const { data: PROJECT_MEMBERS } = useGetUsersForProject(filters.pId)
   const { data: data } = useTeam(filters.tId)
   const { data: TAG_OPTIONS, isLoading, isFetching, isError } = useTags()
   const { data: ALL_USERS } = useGetUsers()
   const { data: teams } = useTeams()
   const { data: projectsResponse } = useProjects(
      filters.tId ? `tId=${filters.tId}` : ""
   )

   const isTagsLoading = isLoading || isFetching
   const TEAM_MEMBERS = data?.members
   const OWNER_FILTERS =
      view === "TASKS"
         ? ALL_USERS
         : view === "TEAMS"
            ? TEAM_MEMBERS
            : PROJECT_MEMBERS

   const activeStatus = filters.status || "all"
   const activeTeam = filters.tId || "all"
   const activeProject = filters.pId || "all"
   const activeOwner = filters.uId || "all"
   const activeTags = filters.tags || "all"
   const activeSort = filters.priority
      ? `priority:${filters.priority}`
      : filters.ttc
         ? `ttc:${filters.ttc}`
         : "all"

   const selectedStatusLabel =
      STATUS_FILTERS.find((s) => s.value === activeStatus)?.label ??
      "All Statuses"

   const selectedTeamLabel =
      activeTeam === "all"
         ? "All Teams"
         : (teams?.find((t) => t._id === activeTeam)?.name ?? "All Teams")

   const selectedProjectLabel =
      activeProject === "all"
         ? "All Projects"
         : (projectsResponse?.projects?.find((p) => p._id === activeProject)
            ?.name ?? "All Projects")

   const selectedOwnerLabel =
      activeOwner === "all"
         ? "All Owners"
         : (OWNER_FILTERS?.find((o) => o._id === activeOwner)?.name ??
            "All Owners")

   const selectedSortLabel =
      activeSort === "all"
         ? "Default"
         : (SORT_OPTIONS.find((s) => `${s.option}:${s.value}` === activeSort)
            ?.label ?? "Default")

   const handleSortChange = (val: string | null) => {
      if (!val || val === "all") {
         setFilters({ priority: "all", ttc: "all" })
         return
      }
      const [option, dir] = val.split(":")
      if (option === "priority") {
         setFilters({ ttc: "all", priority: dir })
      } else {
         setFilters({ priority: "all", ttc: dir })
      }
   }

   return (
      <Card className="sticky top-20 h-full w-full shrink-0 gap-0 lg:w-64">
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

         <CardContent className="flex flex-col gap-4 py-4">
            <FilterSection label="Status">
               <Select
                  value={activeStatus}
                  onValueChange={(val) => setFilters("status", val ?? "all")}
               >
                  <SelectTrigger size="sm" className="w-full text-xs">
                     <SelectValue>{selectedStatusLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                     {STATUS_FILTERS.map((sf) => (
                        <SelectItem key={sf.value} value={sf.value} className="text-xs">
                           {sf.value === "all" ? (
                              <CircleDashedIcon
                                 weight="bold"
                                 className="size-3.5 text-muted-foreground"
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
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
            </FilterSection>

            {(view === "PROJECTS" || view === "TASKS") && (
               <FilterSection label="Team">
                  <Select
                     value={activeTeam}
                     onValueChange={(val) => setFilters("tId", val ?? "all")}
                  >
                     <SelectTrigger size="sm" className="w-full text-xs">
                        <SelectValue>{selectedTeamLabel}</SelectValue>
                     </SelectTrigger>
                     <SelectContent>
                        <SelectItem value="all" className="text-xs">
                           <CircleDashedIcon
                              weight="bold"
                              className="size-3.5 text-muted-foreground"
                           />
                           All Teams
                        </SelectItem>
                        {teams?.map((tf) => (
                           <SelectItem key={tf._id} value={tf._id} className="text-xs">
                              <span className="size-1.5 rounded-full bg-primary/60" />
                              {tf.name}
                           </SelectItem>
                        ))}
                     </SelectContent>
                  </Select>
               </FilterSection>
            )}

            {(view === "TEAMS" || view === "TASKS") && (
               <FilterSection label="Projects">
                  <Select
                     value={activeProject}
                     onValueChange={(val) => setFilters("pId", val ?? "all")}
                  >
                     <SelectTrigger size="sm" className="w-full text-xs">
                        <SelectValue>{selectedProjectLabel}</SelectValue>
                     </SelectTrigger>
                     <SelectContent>
                        <SelectItem value="all" className="text-xs">
                           <CircleDashedIcon
                              weight="bold"
                              className="size-3.5 text-muted-foreground"
                           />
                           All Projects
                        </SelectItem>
                        {projectsResponse?.projects?.map((pf) => (
                           <SelectItem key={pf._id} value={pf._id} className="text-xs">
                              <span className="size-1.5 rounded-full bg-primary/60" />
                              {pf.name}
                           </SelectItem>
                        ))}
                     </SelectContent>
                  </Select>
               </FilterSection>
            )}

            <FilterSection label="Owner">
               <Select
                  value={activeOwner}
                  onValueChange={(val) => setFilters("uId", val ?? "all")}
               >
                  <SelectTrigger size="sm" className="w-full text-xs">
                     <SelectValue>{selectedOwnerLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                     <SelectItem value="all" className="text-xs">
                        <CircleDashedIcon
                           weight="bold"
                           className="size-3.5 text-muted-foreground"
                        />
                        All Owners
                     </SelectItem>
                     {OWNER_FILTERS?.map((of) => (
                        <SelectItem key={of._id} value={of._id} className="text-xs">
                           <Avatar className="size-4">
                              <AvatarFallback className="text-[8px] font-bold">
                                 {of.name
                                    .split(" ")
                                    .map((s) => s.charAt(0).toUpperCase())
                                    .join("")}
                              </AvatarFallback>
                           </Avatar>
                           {of.name}
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
            </FilterSection>

            <FilterSection label="Tags">
               <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {isTagsLoading ? (
                     <>
                        {Array.from({ length: 5 }, (_, i) => (<Skeleton key={i} className="h-4 w-14 rounded-3xl" />))}
                     </>
                  ) : (
                     <>
                        {isError ? (
                           <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <WarningCircleIcon className="text-destructive size-3.5" /> Cannot load tags please refresh
                           </div>
                        ) : (
                           <>
                              {TAG_OPTIONS?.map((tag) => (
                                 <Badge
                                    key={tag._id}
                                    onClick={() => {
                                       activeTags === tag.name
                                          ? setFilters("tags", "all")
                                          : setFilters("tags", tag.name)
                                    }}
                                    variant={activeTags.includes(tag.name) ? "default" : "secondary"}
                                    className={cn(
                                       "cursor-pointer text-[10px] transition-colors select-none",
                                       activeTags.includes(tag.name)
                                          ? "bg-primary/20 text-primary hover:bg-primary/30 dark:text-blue-400"
                                          : "hover:bg-muted"
                                    )}
                                 >
                                    {tag.name}
                                    {activeTags.includes(tag.name) && <XIcon />}
                                 </Badge>
                              ))}
                           </>
                        )}
                     </>
                  )}

               </div>
            </FilterSection>

            <Separator />

            <FilterSection label="Sort By">
               <Select value={activeSort} onValueChange={handleSortChange}>
                  <SelectTrigger size="sm" className="w-full text-xs">
                     <SelectValue>{selectedSortLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                     <SelectItem value="all" className="text-xs">
                        <CircleDashedIcon
                           weight="bold"
                           className="size-3.5 text-muted-foreground"
                        />
                        Default
                     </SelectItem>
                     {SORT_OPTIONS.map((so) => {
                        const itemValue = `${so.option}:${so.value}`
                        return (
                           <SelectItem
                              key={itemValue}
                              value={itemValue}
                              className="text-xs"
                           >
                              {so.dir === "up" ? (
                                 <ArrowUpIcon weight="bold" className="size-3.5" />
                              ) : (
                                 <ArrowDownIcon weight="bold" className="size-3.5" />
                              )}
                              {so.label}
                           </SelectItem>
                        )
                     })}
                  </SelectContent>
               </Select>
            </FilterSection>
         </CardContent>

         <CardFooter className="flex flex-col border-t pt-3">
            <Button
               variant="ghost"
               size="sm"
               type="button"
               className="w-full text-xs text-muted-foreground"
               onClick={() => resetFilter()}
            >
               Reset All Filters
            </Button>
         </CardFooter>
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
         {children}
      </div>
   )
}
