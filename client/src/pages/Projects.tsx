import { Badge } from "@/components/ui/badge"
import ProjectFilters from "@/components/projects/ProjectFilters"
import ProjectList from "@/components/projects/ProjectList"

export default function Projects() {
    return (
        <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
            <div className="flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
                <h1 className="text-base font-semibold">
                    Projects{" "}
                    <span className="font-normal text-muted-foreground">
                        / All Projects
                    </span>
                </h1>
                <Badge variant="secondary" className="text-xs">
                    {/* {filtered.length} project{filtered.length !== 1 && "s"} */} 10
                    projects
                </Badge>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-5 lg:flex-row">
                <ProjectFilters

                />
                <ProjectList
                    projects={projects}

                    onCreateNew={() => { }}
                />
            </div>
        </div>
    )
}
