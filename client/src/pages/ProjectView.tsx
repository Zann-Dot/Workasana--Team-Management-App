import {
   CalendarBlankIcon,
   CaretRightIcon,
   FolderIcon,
   UsersIcon,
   WarningIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"
import { Link, useParams } from "react-router"

import TaskFilters from "@/components/projects/TaskFilters"
import TaskList from "@/components/projects/TaskList"
import { Badge } from "@/components/ui/badge"
import { useProject } from "@/hooks/useProjects"
import { format } from "date-fns"
import { useGetTasks } from "@/hooks/useTasks"
import { Skeleton } from "@/components/ui/skeleton"

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
   inprogress: {
      label: "In Progress",
      className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
   },
   completed: {
      label: "Completed",
      className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
   },
   inreview: {
      label: "In Review",
      className: "bg-primary/10 text-primary dark:text-blue-500/90",
   },
}

const PRIORITY_CONFIG: Record<string, { label: string; dotClass: string }> = {
   high: { label: "High", dotClass: "bg-destructive" },
   medium: { label: "Medium", dotClass: "bg-amber-500" },
   low: { label: "Low", dotClass: "bg-emerald-500" },
}

export default function ProjectView() {
   const { id } = useParams()
   const { data: project, isLoading: isProjectLoading, isError } = useProject(id)
   const { data, isLoading: isTaskLoading } = useGetTasks(`project=${id}`);

   const completedTask = data?.tasks?.filter(
      (t) => t.status === "completed"
   ).length
   const statusInfo = STATUS_CONFIG[project?.status as string]
   const priorityInfo = PRIORITY_CONFIG[project?.priority as string]
   const dueDate =
      project?.dueOn && format(project?.dueOn as Date, "MMM dd, yyyy")

   return (
      <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
         {isError ? (
            <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
               <nav className="flex items-center gap-3 text-sm">
                  <WarningIcon className="text-destructive/40 dark:text-destructive/70" size={25} />
                  <div className="flex flex-col text-xs text-blue-800/80 dark:text-blue-200/40">
                     <div>Cannot load project metadata.</div>
                     <div>Please Try Again Later</div>
                  </div>
               </nav>
            </div>
         ) : (
            <>
               <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
                  <nav className="flex items-center gap-1.5 text-sm">
                     <Link
                        to="/projects"
                        className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                     >
                        <FolderIcon weight="duotone" className="size-4" />
                        Projects
                     </Link>
                     <CaretRightIcon
                        weight="bold"
                        className="size-3.5 text-muted-foreground/50"
                     />
                     {isProjectLoading ? (
                        <Skeleton className="h-3 w-65" />
                     ) : (
                        <span className="font-medium text-foreground">
                           {project?.name}
                        </span>
                     )}
                  </nav>

                  {isProjectLoading ? (
                     <div className="flex items-center gap-2">
                        <Skeleton className="h-3 w-25" />
                        <Skeleton className="h-3 w-25" />
                     </div>
                  ) : (
                     <div className="flex items-center gap-2">
                        {statusInfo && (
                           <span
                              className={cn(
                                 "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
                                 statusInfo.className
                              )}
                           >
                              {statusInfo.label}
                           </span>
                        )}
                        {priorityInfo && (
                           <span className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                              <span
                                 className={cn(
                                    "size-2 rounded-full",
                                    priorityInfo.dotClass
                                 )}
                              />
                              {priorityInfo.label} Priority
                           </span>
                        )}
                     </div>
                  )}
               </div>

               <div className="border-b bg-muted/20 px-5 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                     {isProjectLoading ? (
                        <Skeleton className="h-3 w-125" />
                     ) : (
                        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                           {project?.description}
                        </p>
                     )}

                     <div className="flex shrink-0 flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        {isProjectLoading ? (
                           <Skeleton className="h-3 w-18" />
                        ) : (
                           <span className="flex items-center gap-1.5">
                              <UsersIcon weight="duotone" className="size-4" />
                              <Badge variant="secondary" className="text-[10px]">
                                 {project?.teamId.name}
                              </Badge>
                           </span>
                        )}

                        {isProjectLoading ? (
                           <Skeleton className="h-3 w-24" />
                        ) : (
                           <span className="flex items-center gap-1.5">
                              <CalendarBlankIcon weight="duotone" className="size-4" />
                              Due {dueDate}
                           </span>
                        )}

                        {isTaskLoading ? (
                           <Skeleton className="h-3 w-20" />
                        ) : (
                           <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-medium text-primary dark:text-blue-400">
                              {completedTask}/{data?.totalTasks} tasks done
                           </span>
                        )}
                     </div>
                  </div>
               </div>
            </>
         )}

         <div className="flex flex-1 flex-col gap-5 p-5 lg:flex-row lg:items-start">
            <TaskFilters />

            <div className="flex min-h-0 min-w-0 flex-1 flex-col ">
               <TaskList projectId={id} />
            </div>
         </div>
      </div>
   )
}
