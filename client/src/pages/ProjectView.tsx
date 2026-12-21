import { useState } from "react"
import {
   CalendarBlankIcon,
   CaretRightIcon,
   DotsThreeIcon,
   EyeIcon,
   FolderIcon,
   PencilSimpleIcon,
   TrashIcon,
   UsersIcon,
   WarningIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"
import { Link, useNavigate, useParams } from "react-router"

import NewProjectModal from "@/components/dashboard/NewProjectModal"
import TaskFilters from "@/components/TaskFilters"
import TaskList from "@/components/TaskList"
import { Badge } from "@/components/ui/badge"
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog"
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDeleteProject, useProject } from "@/hooks/useProjects"
import { format } from "date-fns"
import { useGetTasks } from "@/hooks/useTasks"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { useFilterParams } from "@/hooks/useFilterParams"
import NewTaskModal from "@/components/dashboard/NewTaskModal"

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

export type TaskQueriesType = {
   page: string
   limit: string
   pId: string | undefined
   status: string | undefined
   priority: string | undefined
   tId: string | undefined
   uId: string | undefined
   tags: string | undefined
   ttc: string | undefined
}
export default function ProjectView() {
   const { id } = useParams()
   const navigate = useNavigate()
   const [isUpdateOpen, setIsUpdateOpen] = useState(false)
   const [taskModalOpen, setTaskModalOpen] = useState(false)
   const [isDeleteOpen, setIsDeleteOpen] = useState(false)

   const taskQueries: TaskQueriesType = {
      page: "1" as string,
      limit: "7",
      pId: id as string | undefined,
      status: undefined as string | undefined,
      priority: undefined as string | undefined,
      tId: undefined as string | undefined,
      uId: undefined as string | undefined,
      tags: undefined as string | undefined,
      ttc: undefined as string | undefined,
   }

   const { searchParams, setFilters, resetFilter, filters } =
      useFilterParams(taskQueries)
   const param = new URLSearchParams(searchParams)

   const {
      data: project,
      isLoading: isProjectLoading,
      isFetching,
      isError,
   } = useProject(id)
   const { data, isLoading: isTaskLoading } = useGetTasks(param.toString())
   const { mutate: deleteProject } = useDeleteProject()

   const priorityInfo = PRIORITY_CONFIG[project?.priority as string]
   const statusInfo = STATUS_CONFIG[project?.status as string]
   const completedTask = data?.tasks?.filter(
      (t) => t.status === "completed"
   ).length

   const isProjectFetching = isProjectLoading || isFetching

   return (
      <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
         {isError ? (
            <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
               <nav className="flex items-center gap-3 text-sm">
                  <WarningIcon
                     className="text-destructive/40 dark:text-destructive/70"
                     size={25}
                  />
                  <div className="flex flex-col text-xs text-blue-800/80 dark:text-blue-200/40">
                     <div>Cannot load project metadata.</div>
                     <div>Please Try Again Later</div>
                  </div>
               </nav>
            </div>
         ) : (
            <>
               <div className="sticky top-0 z-10 flex flex-col md:flex-row h-full md:h-14 md:items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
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
                     {isProjectFetching ? (
                        <Skeleton className="h-3 w-65" />
                     ) : (
                        <span className="font-medium text-foreground my-2">
                           {project?.name}
                        </span>
                     )}
                  </nav>

                  {isProjectFetching ? (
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
                        <DropdownMenu>
                           <DropdownMenuTrigger
                              render={
                                 <Button variant="ghost" className="p-0 ms-auto" size="icon-sm">
                                    <DotsThreeIcon className=" size-full text-sidebar-ring" />
                                 </Button>
                              }
                           />
                           <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setIsUpdateOpen(true)}>
                                 <PencilSimpleIcon weight="duotone" />
                                 Update
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                 onClick={() => navigate(`/projects/${id}/review`)}
                              >
                                 <EyeIcon weight="duotone" />
                                 Review
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                 variant="destructive"
                                 onClick={() => setIsDeleteOpen(true)}
                              >
                                 <TrashIcon weight="duotone" />
                                 Delete
                              </DropdownMenuItem>
                           </DropdownMenuContent>
                        </DropdownMenu>
                     </div>
                  )}
               </div>

               <div className="border-b bg-muted/20 px-5 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                     {isProjectFetching ? (
                        <Skeleton className="h-3 w-125" />
                     ) : (
                        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                           {project?.description}
                        </p>
                     )}

                     <div className="flex shrink-0 flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        {isProjectFetching ? (
                           <Skeleton className="h-3 w-18" />
                        ) : (
                           <span className="flex items-center gap-1.5">
                              <UsersIcon weight="duotone" className="size-4" />
                              <Badge variant="secondary" className="text-[10px]">
                                 {project?.teamId.name}
                              </Badge>
                           </span>
                        )}

                        {isProjectFetching ? (
                           <Skeleton className="h-3 w-24" />
                        ) : (
                           <span className="flex items-center gap-1.5">
                              <CalendarBlankIcon weight="duotone" className="size-4" />
                              Due{" "}
                              {project && format(project?.dueOn as Date, "MMM dd, yyyy")}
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
            <TaskFilters
               setFilters={setFilters}
               resetFilter={resetFilter}
               filters={filters}
               view="PROJECTS"
            />

            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
               <TaskList
                  setTaskModalOpen={setTaskModalOpen}
                  filters={filters}
                  setFilters={setFilters}
                  param={param}
               />
            </div>
         </div>

         <NewProjectModal
            isUpdate={true}
            projectId={id}
            open={isUpdateOpen}
            onOpenChange={setIsUpdateOpen}
         />

         <NewTaskModal onOpenChange={setTaskModalOpen} open={taskModalOpen} />

         <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
            <DialogContent className="sm:max-w-md">
               <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-destructive">
                     <WarningIcon weight="duotone" className="size-5" />
                     Delete Project
                  </DialogTitle>
                  <DialogDescription>
                     Are you sure you want to delete{" "}
                     <span className="font-medium text-foreground">
                        {project?.name ?? "this project"}
                     </span>
                     ? This action cannot be undone, and all tasks associated with this
                     project will also be permanently deleted.
                  </DialogDescription>
               </DialogHeader>
               <DialogFooter>
                  <Button
                     variant="outline"
                     type="button"
                     onClick={() => setIsDeleteOpen(false)}
                  >
                     Cancel
                  </Button>
                  <Button
                     variant="destructive"
                     type="button"
                     onClick={() => {
                        id &&
                           deleteProject(id, {
                              onSettled: () => {
                                 setIsDeleteOpen(false)
                                 navigate("/projects")
                              },
                           })
                     }}
                  >
                     Delete Project
                  </Button>
               </DialogFooter>
            </DialogContent>
         </Dialog>
      </div>
   )
}
