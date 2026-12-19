import { useState } from "react"
import { CheckSquareOffsetIcon } from "@phosphor-icons/react"

import NewTaskModal from "@/components/dashboard/NewTaskModal"
import TaskFilters from "@/components/TaskFilters"
import TaskListComponent from "@/components/TaskList"
import { useFilterParams } from "@/hooks/useFilterParams"
import { useGetTasks } from "@/hooks/useTasks"
import type { TaskQueriesType } from "@/pages/ProjectView"

const DEFAULT_TASK_QUERIES: TaskQueriesType = {
   page: "1",
   limit: "7",
   pId: undefined,
   status: undefined,
   priority: undefined,
   tId: undefined,
   uId: undefined,
   tags: undefined,
   ttc: undefined,
}

export default function Tasks() {
   const [taskModalOpen, setTaskModalOpen] = useState(false)
   const { searchParams, setFilters, resetFilter, filters } =
      useFilterParams(DEFAULT_TASK_QUERIES)
   const param = new URLSearchParams(searchParams)
   const { data } = useGetTasks(param.toString())

   return (
      <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
         <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
            <div className="flex items-center gap-2">
               <CheckSquareOffsetIcon
                  weight="duotone"
                  className="size-4 text-primary dark:text-blue-400"
               />
               <h1 className="text-sm font-semibold text-foreground">Tasks</h1>
            </div>

            {data?.totalTasks !== undefined && (
               <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-medium text-primary dark:text-blue-400">
                  {data.totalTasks} {data.totalTasks === 1 ? "task" : "tasks"}
               </span>
            )}
         </div>

         <div className="flex flex-1 flex-col gap-5 p-5 lg:flex-row lg:items-start">
            <TaskFilters
               setFilters={setFilters}
               filters={filters}
               resetFilter={resetFilter}
               view="TASKS"
            />

            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
               <TaskListComponent
                  setTaskModalOpen={setTaskModalOpen}
                  filters={filters}
                  setFilters={setFilters}
                  param={param}
               />
            </div>
         </div>

         <NewTaskModal onOpenChange={setTaskModalOpen} open={taskModalOpen} />
      </div>
   )
}
