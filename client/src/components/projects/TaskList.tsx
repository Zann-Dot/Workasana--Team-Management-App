import {
   CalendarBlankIcon,
   CheckSquareOffsetIcon,
   ClockCountdownIcon,
   MagnifyingGlassIcon,
   PlusIcon,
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

const DEMO_TASKS = [
   {
      _id: "task-1",
      name: "Redesign landing page hero section",
      status: "inprogress",
      priority: "high",
      dueDate: "Dec 10, 2026",
      timeToComplete: 3,
      tags: ["Design", "Urgent"],
      owners: [
         { name: "Alex Johnson", initials: "AJ" },
         { name: "Sarah Kim", initials: "SK" },
      ],
   },
   {
      _id: "task-2",
      name: "Fix navigation overflow on mobile",
      status: "todo",
      priority: "medium",
      dueDate: "Dec 15, 2026",
      timeToComplete: 1,
      tags: ["Bug", "Dev"],
      owners: [{ name: "Liam Miller", initials: "LM" }],
   },
   {
      _id: "task-3",
      name: "Write component documentation",
      status: "completed",
      priority: "low",
      dueDate: "Nov 30, 2026",
      timeToComplete: 2,
      tags: ["Feature"],
      owners: [{ name: "Rachel Kumar", initials: "RK" }],
   },
   {
      _id: "task-4",
      name: "Integrate design tokens into Tailwind config",
      status: "blocked",
      priority: "high",
      dueDate: "Dec 20, 2026",
      timeToComplete: 5,
      tags: ["Design", "Backend"],
      owners: [
         { name: "Paul Nygard", initials: "PN" },
         { name: "Alex Johnson", initials: "AJ" },
      ],
   },
   {
      _id: "task-5",
      name: "Create interactive prototype for stakeholder review",
      status: "inprogress",
      priority: "medium",
      dueDate: "Dec 8, 2026",
      timeToComplete: 4,
      tags: ["Design", "Feature"],
      owners: [{ name: "Sarah Kim", initials: "SK" }],
   },
]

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

export default function TaskList() {
   return (
      <Card className="flex min-h-0 flex-1 flex-col">

         <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div>
               <CardTitle className="text-base">Tasks</CardTitle>
               <CardDescription>
                  All tasks assigned to this project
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
                     placeholder="Search tasks..."
                     className="h-9 w-52 pl-8 text-xs"
                     readOnly
                  />
               </div>


               <Button size="sm" type="button" className="gap-1.5">
                  <PlusIcon weight="bold" className="size-4" />
                  New Task
               </Button>
            </div>
         </CardHeader>


         <CardContent className="flex-1 p-0">
            {DEMO_TASKS.length === 0 ? (
               <EmptyState />
            ) : (
               <ul className="divide-y">
                  {DEMO_TASKS.map((task) => (
                     <TaskRow key={task._id} task={task} />
                  ))}
               </ul>
            )}
         </CardContent>
      </Card>
   )
}


function TaskRow({ task }: { task: (typeof DEMO_TASKS)[number] }) {
   const status = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.todo

   return (
      <li className="group flex flex-wrap items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/30 md:flex-nowrap">

         <span
            className={cn(
               "size-3 shrink-0 rounded-full ring-2 ring-offset-1 ring-offset-background transition-transform group-hover:scale-110",
               status.dotClass,
               "ring-transparent"
            )}
            title={status.label}
         />


         <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-primary dark:group-hover:text-blue-400">
            {task.name}
         </span>


         <div className="flex shrink-0 flex-wrap items-center gap-2 md:gap-3">

            <span
               className={cn(
                  "size-2 rounded-full",
                  PRIORITY_DOT[task.priority] ?? "bg-muted"
               )}
               title={`${task.priority} priority`}
            />


            <span
               className={cn(
                  "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
                  status.badgeClass
               )}
            >
               {status.label}
            </span>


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

            <div className="flex -space-x-2">
               {task.owners.map((owner) => (
                  <Avatar
                     key={owner.initials}
                     className="size-6 ring-2 ring-background"
                     title={owner.name}
                  >
                     <AvatarFallback className="text-[9px] font-bold">
                        {owner.initials}
                     </AvatarFallback>
                  </Avatar>
               ))}
            </div>


            <span className="flex items-center gap-1 text-xs text-muted-foreground">
               <CalendarBlankIcon weight="duotone" className="size-3.5" />
               {task.dueDate}
            </span>

            <span className="flex items-center gap-1 text-xs text-muted-foreground">
               <ClockCountdownIcon weight="duotone" className="size-3.5" />
               {task.timeToComplete}d
            </span>
         </div>
      </li>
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
