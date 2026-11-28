import { Badge } from "@/components/ui/badge"
import ProjectFilters from "@/components/projects/ProjectFilters"
import ProjectList from "@/components/projects/ProjectList"
import NewProjectModal from "@/components/dashboard/NewProjectModal"
import { useState } from "react"
import { useProjects } from "@/hooks/useProjects"
import { useFilterParams } from "@/hooks/useFilterParams"

export default function Projects() {
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState(1)

  const projectFilters = {
    page: String(page),
    status: "all" as string | undefined,
    priority: "all" as string | undefined,
    sortByDueDate: "asc" as string | undefined,
  }
  const { searchParams, setFilters, resetFilter } = useFilterParams(projectFilters)
  const param = new URLSearchParams(searchParams)
  const { data, isPlaceholderData } = useProjects(param.toString())

  return (
    <>
      <NewProjectModal open={open} onOpenChange={setOpen} />
      <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
        <div className="flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
          <h1 className="text-base font-semibold">
            Projects{" "}
            <span className="font-normal text-muted-foreground">
              / All Projects
            </span>
          </h1>
          <Badge variant="secondary" className="text-xs">
            {data?.totalProjects} project{data?.totalProjects !== 1 && "s"}
          </Badge>
        </div>

        <div className="flex flex-1 flex-col gap-5 p-5 lg:flex-row">
          <ProjectFilters
            setFilters={setFilters}
            resetFilter={resetFilter}
            searchParams={searchParams}
          />
          <ProjectList
            setOpen={setOpen}
            data={data}
            page={page}
            setPage={setPage}
            isPlaceholderData={isPlaceholderData}
          />
        </div>
      </div>
    </>
  )
}
