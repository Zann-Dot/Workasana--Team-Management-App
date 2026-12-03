import { useState } from "react"
import {
  ArrowLeftIcon,
  BuildingsIcon,
  CalendarBlankIcon,
  CaretRightIcon,
  CheckCircleIcon,
  CheckSquareOffsetIcon,
  CircleDashedIcon,
  ClockCountdownIcon,
  FlagIcon,
  FolderIcon,
  PencilSimpleIcon,
  ProhibitIcon,
  SpinnerIcon,
  TagIcon,
  UsersIcon,
  WarningIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"
import { format } from "date-fns"
import { Link, useParams } from "react-router"

import NewTaskModal from "@/components/dashboard/NewTaskModal"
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
import { Skeleton } from "@/components/ui/skeleton"
import { useTask } from "@/hooks/useTasks"

const STATUS_CONFIG: Record<
  string,
  { label: string; className: string; dotClass: string; icon: React.ReactNode }
> = {
  todo: {
    label: "To Do",
    className: "bg-muted/70 text-muted-foreground",
    dotClass: "bg-muted-foreground",
    icon: <CircleDashedIcon weight="bold" className="size-3.5" />,
  },
  inprogress: {
    label: "In Progress",
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    dotClass: "bg-amber-500",
    icon: <SpinnerIcon weight="bold" className="size-3.5" />,
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
    icon: <CheckCircleIcon weight="bold" className="size-3.5" />,
  },
  blocked: {
    label: "Blocked",
    className: "bg-destructive/10 text-destructive",
    dotClass: "bg-destructive",
    icon: <ProhibitIcon weight="bold" className="size-3.5" />,
  },
}

const PRIORITY_CONFIG: Record<
  string,
  { label: string; dotClass: string; textClass: string }
> = {
  high: {
    label: "High",
    dotClass: "bg-destructive",
    textClass: "text-destructive",
  },
  medium: {
    label: "Medium",
    dotClass: "bg-amber-500",
    textClass: "text-amber-600 dark:text-amber-400",
  },
  low: {
    label: "Low",
    dotClass: "bg-emerald-500",
    textClass: "text-emerald-600 dark:text-emerald-400",
  },
}

function resolveName(field: unknown): string {
  if (!field) return "—"
  if (typeof field === "string") return field
  if (typeof field === "object" && "name" in field) {
    return String((field as { name: string }).name)
  }
  return "—"
}

function formatDate(date?: Date | string): string {
  if (!date) return "—"
  return format(new Date(date), "MMM dd, yyyy")
}

export default function TaskView() {
  const { id } = useParams()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const { data: task, isLoading, isError } = useTask(id)

  const statusInfo = STATUS_CONFIG[task?.status ?? "todo"] ?? STATUS_CONFIG.todo
  const priorityInfo =
    PRIORITY_CONFIG[task?.priority ?? "medium"] ?? PRIORITY_CONFIG.medium

  return (
    <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
      <div className="sticky top-0 z-10 flex h-14 items-center justify-between gap-3 border-b bg-background/80 px-5 backdrop-blur">
        <nav className="flex min-w-0 items-center gap-1.5 text-sm">
          <Link
            to="/projects"
            className="flex shrink-0 items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <FolderIcon weight="duotone" className="size-4" />
            <span className="hidden sm:inline">Projects</span>
          </Link>
          <CaretRightIcon
            weight="bold"
            className="size-3.5 shrink-0 text-muted-foreground/50"
          />
          <span className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
            <CheckSquareOffsetIcon weight="duotone" className="size-4" />
            <span className="hidden sm:inline">Task</span>
          </span>
          <CaretRightIcon
            weight="bold"
            className="size-3.5 shrink-0 text-muted-foreground/50"
          />
          {isLoading ? (
            <Skeleton className="h-3.5 w-40" />
          ) : (
            <span className="truncate font-medium text-foreground">
              {task?.name ?? "Task Details"}
            </span>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            className="gap-1.5 text-xs"
            render={<Link to={`/projects/${task?.project._id}`} />}
          >
            <ArrowLeftIcon weight="bold" className="size-3.5" />
            <span className="hidden sm:inline">Back</span>
          </Button>

          <Button
            size="sm"
            type="button"
            className="gap-1.5 text-xs"
            disabled={isLoading || isError}
            onClick={() => setIsEditOpen(true)}
          >
            <PencilSimpleIcon weight="bold" className="size-3.5" />
            Modify Task
          </Button>
        </div>
      </div>


      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 p-5">
        {isError ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
                <WarningIcon
                  weight="duotone"
                  className="size-6 text-destructive"
                />
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-foreground">
                  Unable to load task details
                </p>
                <p className="max-w-xs text-xs text-muted-foreground">
                  Something went wrong while fetching this task. Please
                  try again later.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <Card>
                <CardHeader className="border-b pb-4">
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex items-center gap-2.5">
                        {isLoading ? (
                          <Skeleton className="size-3 shrink-0 rounded-full" />
                        ) : (
                          <span
                            className={cn(
                              "size-3 shrink-0 rounded-full",
                              statusInfo.dotClass
                            )}
                          />
                        )}
                        {isLoading ? (
                          <Skeleton className="h-6 w-64" />
                        ) : (
                          <CardTitle className="text-xl leading-snug">
                            {task?.name}
                          </CardTitle>
                        )}
                      </div>
                      <CardDescription>
                        Task overview, assignees, and classification
                      </CardDescription>
                    </div>

                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-6 w-24 rounded-full" />
                        <Skeleton className="h-6 w-24 rounded-full" />
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                            statusInfo.className
                          )}
                        >
                          {statusInfo.icon}
                          {statusInfo.label}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                          <span
                            className={cn(
                              "size-2 rounded-full",
                              priorityInfo.dotClass
                            )}
                          />
                          {priorityInfo.label} Priority
                        </span>
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-6 pt-5">
                  <div className="flex flex-col gap-2.5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      <UsersIcon weight="duotone" className="size-3.5" />
                      Assigned Owners
                    </span>

                    {isLoading ? (
                      <div className="flex flex-wrap gap-2">
                        <Skeleton className="h-10 w-36 rounded-lg" />
                        <Skeleton className="h-10 w-36 rounded-lg" />
                      </div>
                    ) : !task?.owners || task.owners.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No owners assigned.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2.5">
                        {task.owners.map((owner, idx) => {
                          const ownerObj =
                            typeof owner === "object" && owner !== null
                              ? owner
                              : null
                          const ownerName =
                            ownerObj?.name ?? String(owner)
                          const ownerEmail = ownerObj?.email
                          const initials = ownerName
                            .split(" ")
                            .map((part) =>
                              part.charAt(0).toUpperCase()
                            )
                            .slice(0, 2)
                            .join("")

                          return (
                            <div
                              key={ownerObj?._id ?? idx}
                              className="flex items-center gap-2.5 rounded-lg border bg-muted/20 px-3 py-2"
                            >
                              <Avatar className="size-7">
                                <AvatarFallback className="text-[10px] font-bold">
                                  {initials || "U"}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="text-xs font-medium text-foreground">
                                  {ownerName}
                                </span>
                                {ownerEmail && (
                                  <span className="text-[11px] text-muted-foreground">
                                    {ownerEmail}
                                  </span>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div className="flex flex-col gap-2.5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      <TagIcon weight="duotone" className="size-3.5" />
                      Tags
                    </span>

                    {isLoading ? (
                      <div className="flex gap-1.5">
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-5 w-14 rounded-full" />
                      </div>
                    ) : !task?.tags || task.tags.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No tags added.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {task.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="rounded-full px-2.5 py-0.5 text-xs"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="border-b pb-4">
                  <CardTitle className="text-base">Timeline</CardTitle>
                  <CardDescription>
                    Key dates and completion milestones
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 pt-5 sm:grid-cols-2">
                  <DetailTile
                    icon={
                      <CalendarBlankIcon
                        weight="duotone"
                        className="size-4"
                      />
                    }
                    label="Due Date"
                    value={formatDate(task?.dueDate)}
                    loading={isLoading}
                  />
                  <DetailTile
                    icon={
                      <ClockCountdownIcon
                        weight="duotone"
                        className="size-4"
                      />
                    }
                    label="Created On"
                    value={formatDate(task?.createdAt)}
                    loading={isLoading}
                  />
                  <DetailTile
                    icon={
                      <ClockCountdownIcon
                        weight="duotone"
                        className="size-4"
                      />
                    }
                    label="Last Updated"
                    value={formatDate(task?.updatedAt)}
                    loading={isLoading}
                  />
                  <DetailTile
                    icon={
                      <CheckCircleIcon
                        weight="duotone"
                        className="size-4 text-emerald-500"
                      />
                    }
                    label="Completed On"
                    value={formatDate(task?.completedAt)}
                    loading={isLoading}
                  />
                </CardContent>
              </Card>
            </div>

            <Card className="w-full shrink-0 lg:sticky lg:top-20 lg:w-72">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-sm">Task Details</CardTitle>
                <CardDescription className="text-xs">
                  Project, team &amp; estimation
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 pt-4">
                <SidebarRow
                  icon={
                    <FolderIcon weight="duotone" className="size-4" />
                  }
                  label="Project"
                  value={resolveName(task?.project)}
                  loading={isLoading}
                />
                <Separator />
                <SidebarRow
                  icon={
                    <BuildingsIcon
                      weight="duotone"
                      className="size-4"
                    />
                  }
                  label="Team"
                  value={resolveName(task?.team)}
                  loading={isLoading}
                />
                <Separator />
                <SidebarRow
                  icon={
                    <FlagIcon weight="duotone" className="size-4" />
                  }
                  label="Priority"
                  value={
                    <span
                      className={cn(
                        "font-medium",
                        priorityInfo.textClass
                      )}
                    >
                      {priorityInfo.label}
                    </span>
                  }
                  loading={isLoading}
                />
                <Separator />
                <SidebarRow
                  icon={
                    <ClockCountdownIcon
                      weight="duotone"
                      className="size-4"
                    />
                  }
                  label="Time to Complete"
                  value={
                    task?.timeToComplete !== undefined
                      ? `${task.timeToComplete} ${Number(task.timeToComplete) === 1
                        ? "day"
                        : "days"
                      }`
                      : "—"
                  }
                  loading={isLoading}
                />
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <NewTaskModal
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        taskId={id}
        task={task}
      />
    </div>
  )
}

function DetailTile({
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
        <Skeleton className="mt-1 h-4 w-28" />
      ) : (
        <div className="text-sm font-medium text-foreground">{value}</div>
      )}
    </div>
  )
}

function SidebarRow({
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
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="flex items-center gap-2 text-muted-foreground">
        {icon}
        {label}
      </span>
      {loading ? (
        <Skeleton className="h-3.5 w-20" />
      ) : (
        <span className="truncate font-medium text-foreground">{value}</span>
      )}
    </div>
  )
}
