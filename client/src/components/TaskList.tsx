import {
   ArrowRightIcon,
   CalendarBlankIcon,
   CheckSquareOffsetIcon,
   ClockCountdownIcon,
   MagnifyingGlassIcon,
   PlusIcon,
   WarningCircleIcon,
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
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
   Table,
   TableBody,
   TableCell,
   TableHead,
   TableHeader,
   TableRow,
} from "@/components/ui/table"
import { useGetTasks, type TaskResponse, type Tasks } from "@/hooks/useTasks"
import { format } from "date-fns"
import type { QueryObserverResult, RefetchOptions } from "@tanstack/react-query"
import Pagination from "./Pagination"
import { useFilterParams } from "@/hooks/useFilterParams"
import type { TaskQueriesType } from "@/pages/ProjectView"
import { Link } from "react-router"
import { useDebounce } from "@/hooks/useDebouncer"
import { useState } from "react"

const STATUS_CONFIG: Record<
   string,
   { label: string; dotClass: string; badgeClass: string }
> = {
   todo: {
      label: "To Do",
      dotClass: "bg-muted-foreground",
      badgeClass: "bg-muted/60 text-muted-foreground",
   },
   inprogress: {
      label: "In Progress",
      dotClass: "bg-amber-500",
      badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
   },
   completed: {
      label: "Completed",
      dotClass: "bg-emerald-500",
      badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
   },
   blocked: {
      label: "Blocked",
      dotClass: "bg-destructive",
      badgeClass: "bg-destructive/10 text-destructive",
   },
}

const PRIORITY_DOT: Record<string, string> = {
   high: "bg-destructive",
   medium: "bg-amber-500",
   low: "bg-emerald-500",
}

interface TaskListProps {
   projectId?: string
   filters: TaskQueriesType
   setFilters: (
      keyOrUpdates: string | Record<string, string | undefined>,
      value?: string | undefined
   ) => void
   param: URLSearchParams
   setTaskModalOpen: React.Dispatch<React.SetStateAction<boolean>>
}

export default function TaskList({
   filters,
   setFilters,
   param,
   setTaskModalOpen,
}: TaskListProps) {
   const [searchQuery, setSearchQuery] = useState("")
   useDebounce(searchQuery)
   const { data, isError, isLoading, refetch, isPlaceholderData, isFetching } =
      useGetTasks(param.toString())
   const { currentPage, tasks, totalPages } = (data as TaskResponse) || {}
   const prevPage = Number(filters.page)

   const isTaskLoading = isLoading || isFetching

   return (
      <Card className="flex min-h-0 min-w-0 flex-1 flex-col">
         <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div>
               <CardTitle className="text-base">Tasks</CardTitle>
               <CardDescription>All tasks assigned to this project</CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
               <div className="relative">
                  <MagnifyingGlassIcon
                     weight="bold"
                     className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                     type="text"
                     placeholder="Search tasks..."
                     className="h-9 w-52 pl-8 text-xs"
                     name="search"
                     onChange={(e) => setSearchQuery(e.target.value)}
                  />
               </div>

               <Button
                  size="sm"
                  type="button"
                  className="gap-1.5"
                  onClick={() => setTaskModalOpen(true)}
               >
                  <PlusIcon weight="bold" className="size-4" />
                  New Task
               </Button>
            </div>
         </CardHeader>

         <CardContent className="min-w-0 flex-1 p-0">
            {isTaskLoading ? (
               <TaskListSkeleton />
            ) : isError ? (
               <TaskListError refetch={refetch} />
            ) : tasks?.length === 0 ? (
               <EmptyState />
            ) : (
               <Table className="min-w-240 min-[1500px]:min-w-0">
                  <TableHeader>
                     <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-5">Task</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Tags</TableHead>
                        <TableHead>Owners</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead className="pr-5">Est.</TableHead>
                        <TableHead>Action</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {tasks?.map((task) => (
                        <TaskRow key={task._id} task={task} />
                     ))}
                  </TableBody>
               </Table>
            )}
            <div className="px-5">
               <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  isPlaceholderData={isPlaceholderData}
                  setFilters={setFilters}
                  prevPage={prevPage}
               />
            </div>
         </CardContent>
      </Card>
   )
}

function TaskRow({ task }: { task: Tasks }) {
   const status = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.todo

   return (
      <TableRow className="group hover:bg-muted/0">
         <TableCell className="pl-5">
            <div className="flex items-center gap-3">
               <span
                  className={cn(
                     "size-3 shrink-0 rounded-full ring-2 ring-transparent ring-offset-1 ring-offset-background transition-transform group-hover:scale-110",
                     status.dotClass
                  )}
                  title={status.label}
               />
               <span className="text-sm leading-snug font-medium text-foreground transition-colors group-hover:text-primary dark:group-hover:text-blue-400">
                  {task.name}
               </span>
            </div>
         </TableCell>

         <TableCell>
            <span
               className={cn(
                  "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
                  status.badgeClass
               )}
            >
               {status.label}
            </span>
         </TableCell>

         <TableCell>
            <div className="flex items-center gap-1.5">
               <span
                  className={cn(
                     "size-2 rounded-full",
                     PRIORITY_DOT[task.priority] ?? "bg-muted"
                  )}
               />
               <span className="text-xs text-muted-foreground capitalize">
                  {task.priority}
               </span>
            </div>
         </TableCell>

         <TableCell>
            <div className="flex items-center gap-1">
               {task.tags.map((tag) => (
                  <Badge
                     key={tag}
                     variant="secondary"
                     className="rounded-full px-1.5 text-[10px]"
                  >
                     {tag}
                  </Badge>
               ))}
            </div>
         </TableCell>

         <TableCell>
            <div className="flex -space-x-2">
               {task.owners.map((owner) => (
                  <Avatar
                     key={owner._id}
                     className="size-6 ring-2 ring-background"
                     title={owner.name}
                  >
                     <AvatarFallback className="text-[9px] font-bold">
                        {owner.name
                           .split(" ")
                           .map((s) => s.charAt(0).toUpperCase())
                           .join("")}
                     </AvatarFallback>
                  </Avatar>
               ))}
            </div>
         </TableCell>

         <TableCell>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
               <CalendarBlankIcon weight="duotone" className="size-3.5" />
               {format(task?.dueDate as Date, "MMM dd, yyyy")}
            </span>
         </TableCell>

         <TableCell className="pr-5">
            <span className="inline-flex items-center justify-end gap-1 text-xs text-muted-foreground">
               <ClockCountdownIcon weight="duotone" className="size-3.5" />
               {task.timeToComplete}d
            </span>
         </TableCell>

         <TableCell>
            <Button
               variant="secondary"
               nativeButton={false}
               className="bg-primary/5 text-primary hover:bg-primary/10 dark:text-blue-600"
               render={<Link to={`/tasks/${task._id}`} />}
            >
               View
               <ArrowRightIcon />
            </Button>
         </TableCell>
      </TableRow>
   )
}

function EmptyState() {
   return (
      <div className="flex flex-col items-center gap-3 py-20 text-center text-muted-foreground">
         <CheckSquareOffsetIcon
            weight="duotone"
            className="size-12 text-primary/25"
         />
         <p className="text-sm font-medium">No tasks yet</p>
         <p className="max-w-xs text-xs">
            Create your first task using the{" "}
            <span className="font-medium text-foreground">New Task</span> button
            above.
         </p>
      </div>
   )
}

function TaskListSkeleton() {
   return (
      <Table className="min-w-240 min-[1500px]:min-w-0">
         <TableHeader>
            <TableRow className="hover:bg-transparent">
               <TableHead className="pl-5">Task</TableHead>
               <TableHead>Status</TableHead>
               <TableHead>Priority</TableHead>
               <TableHead>Tags</TableHead>
               <TableHead>Owners</TableHead>
               <TableHead>Due Date</TableHead>
               <TableHead className="pr-5 text-right">Est.</TableHead>
            </TableRow>
         </TableHeader>
         <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
               <TableRow key={i} className="hover:bg-transparent">
                  <TableCell className="pl-5">
                     <div className="flex items-center gap-3">
                        <Skeleton className="h-3.5 w-48 max-w-xs" />
                     </div>
                  </TableCell>
                  <TableCell>
                     <Skeleton className="h-3.5 w-18 rounded-full" />
                  </TableCell>
                  <TableCell>
                     <Skeleton className="h-3.5 w-14" />
                  </TableCell>
                  <TableCell>
                     <div className="flex items-center gap-1">
                        <Skeleton className="h-3.5 w-12 rounded-full" />
                        <Skeleton className="h-3.5 w-12 rounded-full" />
                     </div>
                  </TableCell>
                  <TableCell>
                     <div className="flex -space-x-2">
                        <Skeleton className="size-6 rounded-full ring-2 ring-background" />
                        <Skeleton className="size-6 rounded-full ring-2 ring-background" />
                     </div>
                  </TableCell>
                  <TableCell>
                     <Skeleton className="h-3.5 w-20" />
                  </TableCell>
                  <TableCell className="pr-5 text-right">
                     <Skeleton className="ml-auto h-3.5 w-8" />
                  </TableCell>
               </TableRow>
            ))}
         </TableBody>
      </Table>
   )
}

function TaskListError({
   refetch,
}: {
   refetch: (
      options?: RefetchOptions | undefined
   ) => Promise<QueryObserverResult<TaskResponse, Error>>
}) {
   return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
         <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <WarningCircleIcon
               weight="duotone"
               className="size-6 text-destructive"
            />
         </div>
         <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-foreground">
               Failed to load tasks
            </p>
            <p className="max-w-xs text-xs text-muted-foreground">
               Something went wrong while fetching tasks for this project. Please try
               again or refresh the page.
            </p>
         </div>
         <Button
            variant="outline"
            size="sm"
            type="button"
            className="mt-1 gap-1.5 text-xs"
            onClick={() => refetch()}
         >
            Try again
         </Button>
      </div>
   )
}
