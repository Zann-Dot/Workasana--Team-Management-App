import {
   CalendarBlankIcon,
   CaretLeftIcon,
   CaretRightIcon,
   CheckCircleIcon,
   ClockCountdownIcon,
   FolderIcon,
   MagnifyingGlassIcon,
   PlusIcon,
   SpinnerIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"
import { Link } from "react-router"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
   type ProjectResponse
} from "@/hooks/useProjects"
import { useState, type Dispatch } from "react"
import { useDebounce } from "@/hooks/useDebouncer"

export interface DemoProject {
   _id: string
   name: string
   team: string
   status: string
   dueOn: string
   priority: string
   description: string
}

const STATUS_MAP: Record<
   string,
   { label: string; className: string; icon: React.ReactNode }
> = {
   inprogress: {
      label: "In Progress",
      className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      icon: <SpinnerIcon weight="bold" className="size-3" />,
   },
   completed: {
      label: "Completed",
      className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      icon: <CheckCircleIcon weight="bold" className="size-3" />,
   },
   inreview: {
      label: "In Review",
      className: "bg-primary/10 text-primary dark:text-blue-500/90",
      icon: <ClockCountdownIcon weight="bold" className="size-3" />,
   },
}

const PRIORITY_DOT: Record<string, string> = {
   high: "bg-destructive",
   medium: "bg-amber-500",
   low: "bg-emerald-500",
}

export interface ProjectListProps {
   setOpen: Dispatch<React.SetStateAction<boolean>>
   data: ProjectResponse | undefined
   filters: {
      page: string
      status: string | undefined
      priority: string | undefined
      sortByDueDate: string | undefined
   }
   setFilters: (key: string, value: string | undefined) => void
   isPlaceholderData: boolean
}

export default function ProjectList({
   setOpen,
   data,
   filters,
   setFilters,
   isPlaceholderData,
}: ProjectListProps) {
   const [searchQuery, setSearchQuery] = useState("")
   useDebounce(searchQuery)
   const { currentPage, projects, totalPages } = (data as ProjectResponse) || {}
   const prevPage = Number(filters.page)
   return (
      <Card className="flex-1">
         <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div>
               <CardTitle className="text-base">All Projects</CardTitle>
               <CardDescription>
                  Browse, search and manage all your team projects
               </CardDescription>
            </div>
            <div className="flex items-center gap-2">
               <div className="relative">
                  <MagnifyingGlassIcon
                     weight="bold"
                     className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                     type="text"
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     placeholder="Search projects..."
                     className="h-9 w-56 pl-8 text-xs"
                  />
               </div>

               <Button
                  size="sm"
                  type="button"
                  className="gap-1.5"
                  onClick={() => setOpen(true)}
               >
                  <PlusIcon weight="bold" className="size-4" />
                  New Project
               </Button>
            </div>
         </CardHeader>

         <CardContent className="flex h-full flex-col justify-between">
            {projects?.length === 0 ? (
               <div className="flex flex-col items-center gap-2 py-16 text-center text-muted-foreground">
                  <FolderIcon weight="duotone" className="size-10 text-primary/30" />
                  <p className="text-sm font-medium">
                     No projects match your criteria
                  </p>
                  <p className="text-xs text-muted-foreground">
                     Try adjusting your search or filters.
                  </p>
               </div>
            ) : (
               <div className="divide-y">
                  {projects?.map((project) => {
                     const statusInfo = STATUS_MAP[project.status]
                     const dueFormatted = new Date(project.dueOn).toLocaleDateString(
                        "en-US",
                        { month: "short", day: "numeric", year: "numeric" }
                     )

                     return (
                        <Link
                           key={project._id}
                           to={`/projects/${project._id}`}
                           className="group -mx-3 flex items-center gap-4 rounded-lg px-3 py-3.5 transition-colors first:pt-0 last:pb-0 hover:bg-muted/30"
                        >
                           <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/50 transition-colors group-hover:bg-primary/10">
                              <FolderIcon
                                 weight="duotone"
                                 className="size-4.5 text-muted-foreground transition-colors group-hover:text-primary dark:group-hover:text-blue-500/90"
                              />
                           </div>

                           <div className="flex flex-1 flex-col gap-0.5">
                              <div className="flex items-center gap-2">
                                 <span
                                    className={cn(
                                       "size-2 rounded-full",
                                       PRIORITY_DOT[project.priority] ?? "bg-muted"
                                    )}
                                    title={`${project.priority} priority`}
                                 />
                                 <span className="text-sm font-medium text-foreground transition-colors group-hover:text-primary dark:group-hover:text-blue-500/90">
                                    {project.name}
                                 </span>
                                 <Badge variant="secondary" className="text-[10px]">
                                    {project.teamId.name}
                                 </Badge>
                              </div>
                              <p className="line-clamp-1 text-xs text-muted-foreground">
                                 {project.description}
                              </p>
                           </div>

                           <div className="flex shrink-0 items-center gap-3">
                              {statusInfo && (
                                 <span
                                    className={cn(
                                       "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                                       statusInfo.className
                                    )}
                                 >
                                    {statusInfo.icon}
                                    {statusInfo.label}
                                 </span>
                              )}

                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                 <CalendarBlankIcon
                                    weight="duotone"
                                    className="size-3.5"
                                 />
                                 {dueFormatted}
                              </span>
                           </div>
                        </Link>
                     )
                  })}
               </div>
            )}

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
                           setFilters(
                              "page",
                              String(Math.max(prevPage - 1, 1))
                           )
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
                        disabled={
                           isPlaceholderData || prevPage >= totalPages
                        }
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
         </CardContent>
      </Card>
   )
}
