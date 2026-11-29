import {
   ArrowLeftIcon,
   CalendarBlankIcon,
   CaretRightIcon,
   CheckCircleIcon,
   ClockCountdownIcon,
   FolderIcon,
   SpinnerIcon,
   UsersIcon,
   WarningCircleIcon,
   WarningIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"
import { format } from "date-fns"
import { Link, useParams } from "react-router"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
   Card,
   CardContent,
   CardDescription,
   CardHeader,
   CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useProject } from "@/hooks/useProjects"
import { useGetTasks } from "@/hooks/useTasks"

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

export default function ProjectReview() {
   const { id } = useParams()
   const { data: project, isLoading: isProjectLoading, isError } = useProject(id)
   const { data: taskData, isLoading: isTaskLoading } = useGetTasks(`project=${id}`)

   const tasks = taskData?.tasks ?? []
   const totalTasks = taskData?.totalTasks ?? tasks.length
   const todoCount = tasks.filter((t) => t.status === "todo").length
   const blockedCount = tasks.filter((t) => t.status === "blocked").length
   const completedCount = tasks.filter((t) => t.status === "completed").length
   const inProgressCount = tasks.filter((t) => t.status === "inprogress").length
   const progressPercent =
      totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0

   const statusInfo = STATUS_CONFIG[project?.status as string]
   const priorityInfo = PRIORITY_CONFIG[project?.priority as string]

   const formatDate = (date?: Date | string) => {
      if (!date) return "—"
      return format(new Date(date), "MMM dd, yyyy")
   }

   return (
      <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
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
                  <Skeleton className="h-3 w-32" />
               ) : (
                  <Link
                     to={`/projects/${id}`}
                     className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                     {project?.name ?? "Project"}
                  </Link>
               )}
               <CaretRightIcon
                  weight="bold"
                  className="size-3.5 text-muted-foreground/50"
               />
               <span className="font-medium text-foreground">Review</span>
            </nav>

            <Button
               variant="outline"
               size="sm"
               className="gap-1.5 text-xs"
               nativeButton={false}
               render={<Link to={`/projects/${id}`} />}
            >
               <ArrowLeftIcon weight="bold" className="size-3.5" />
               Back to Project
            </Button>
         </div>

         <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 p-5">
            {isError ? (
               <Card>
                  <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                     <WarningIcon
                        weight="duotone"
                        className="size-10 text-destructive/70"
                     />
                     <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium text-foreground">
                           Unable to load project details
                        </p>
                        <p className="text-xs text-muted-foreground">
                           Please try again later.
                        </p>
                     </div>
                  </CardContent>
               </Card>
            ) : (
               <>
                  <Card>
                     <CardHeader className="border-b pb-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                           <div className="flex flex-col gap-1">
                              {isProjectLoading ? (
                                 <Skeleton className="h-6 w-56" />
                              ) : (
                                 <CardTitle className="text-xl">
                                    {project?.name}
                                 </CardTitle>
                              )}
                              <CardDescription>
                                 Complete project overview and metadata
                              </CardDescription>
                           </div>

                           {isProjectLoading ? (
                              <div className="flex items-center gap-2">
                                 <Skeleton className="h-6 w-24 rounded-full" />
                                 <Skeleton className="h-6 w-24 rounded-full" />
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
                     </CardHeader>

                     <CardContent className="flex flex-col gap-6 pt-5">
                        <div className="flex flex-col gap-1.5">
                           <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                              Description
                           </span>
                           {isProjectLoading ? (
                              <div className="flex flex-col gap-2">
                                 <Skeleton className="h-4 w-full" />
                                 <Skeleton className="h-4 w-2/3" />
                              </div>
                           ) : (
                              <p className="text-sm leading-relaxed text-foreground/90">
                                 {project?.description || "No description provided."}
                              </p>
                           )}
                        </div>

                        <Separator />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                           <DetailItem
                              icon={<UsersIcon weight="duotone" className="size-4" />}
                              label="Team"
                              loading={isProjectLoading}
                              value={
                                 <Badge variant="secondary" className="text-xs">
                                    {project?.teamId?.name ?? "—"}
                                 </Badge>
                              }
                           />
                           <DetailItem
                              icon={
                                 <CalendarBlankIcon
                                    weight="duotone"
                                    className="size-4"
                                 />
                              }
                              label="Due Date"
                              loading={isProjectLoading}
                              value={formatDate(project?.dueOn)}
                           />
                           <DetailItem
                              icon={
                                 <ClockCountdownIcon
                                    weight="duotone"
                                    className="size-4"
                                 />
                              }
                              label="Created On"
                              loading={isProjectLoading}
                              value={formatDate(project?.createdAt)}
                           />
                           <DetailItem
                              icon={
                                 <CheckCircleIcon
                                    weight="duotone"
                                    className="size-4"
                                 />
                              }
                              label={
                                 project?.completedAt
                                    ? "Completed On"
                                    : "Last Updated"
                              }
                              loading={isProjectLoading}
                              value={formatDate(
                                 project?.completedAt ?? project?.updatedAt
                              )}
                           />
                        </div>
                     </CardContent>
                  </Card>

                  <Card>
                     <CardHeader className="border-b pb-4">
                        <div className="flex items-center justify-between gap-2">
                           <div>
                              <CardTitle className="text-base">
                                 Task Progress
                              </CardTitle>
                              <CardDescription>
                                 Breakdown of all tasks associated with this project
                              </CardDescription>
                           </div>
                           {!isTaskLoading && (
                              <span className="text-sm font-semibold text-primary dark:text-blue-400">
                                 {progressPercent}% Complete
                              </span>
                           )}
                        </div>
                     </CardHeader>

                     <CardContent className="flex flex-col gap-5 pt-5">
                        {isTaskLoading ? (
                           <Skeleton className="h-2.5 w-full rounded-full" />
                        ) : (
                           <Progress value={progressPercent} className="h-2.5" />
                        )}

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                           <StatTile
                              label="To Do"
                              count={todoCount}
                              loading={isTaskLoading}
                              icon={
                                 <ClockCountdownIcon
                                    weight="duotone"
                                    className="size-4 text-muted-foreground"
                                 />
                              }
                           />
                           <StatTile
                              label="In Progress"
                              count={inProgressCount}
                              loading={isTaskLoading}
                              icon={
                                 <SpinnerIcon
                                    weight="duotone"
                                    className="size-4 text-amber-500"
                                 />
                              }
                           />
                           <StatTile
                              label="Completed"
                              count={completedCount}
                              loading={isTaskLoading}
                              icon={
                                 <CheckCircleIcon
                                    weight="duotone"
                                    className="size-4 text-emerald-500"
                                 />
                              }
                           />
                           <StatTile
                              label="Blocked"
                              count={blockedCount}
                              loading={isTaskLoading}
                              icon={
                                 <WarningCircleIcon
                                    weight="duotone"
                                    className="size-4 text-destructive"
                                 />
                              }
                           />
                        </div>
                     </CardContent>
                  </Card>
               </>
            )}
         </div>
      </div>
   )
}

function DetailItem({
   icon,
   label,
   value,
   loading,
}: {
   icon: React.ReactNode
   label: string
   value: React.ReactNode
   loading: boolean
}) {
   return (
      <div className="flex flex-col gap-1 rounded-lg border bg-muted/20 p-3">
         <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {icon}
            {label}
         </span>
         {loading ? (
            <Skeleton className="mt-1 h-4 w-24" />
         ) : (
            <div className="text-sm font-medium text-foreground">{value}</div>
         )}
      </div>
   )
}

function StatTile({
   label,
   count,
   icon,
   loading,
}: {
   label: string
   count: number
   icon: React.ReactNode
   loading: boolean
}) {
   return (
      <div className="flex items-center justify-between rounded-lg border bg-card p-3">
         <div className="flex items-center gap-2">
            {icon}
            <span className="text-xs text-muted-foreground">{label}</span>
         </div>
         {loading ? (
            <Skeleton className="h-4 w-6" />
         ) : (
            <span className="text-sm font-semibold text-foreground">
               {count}
            </span>
         )}
      </div>
   )
}
