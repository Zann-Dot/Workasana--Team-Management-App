import { useState } from "react"
import {
  BuildingsIcon,
  CaretRightIcon,
  DotsThreeIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
  UsersFourIcon,
  UsersIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react"
import { Link, useParams } from "react-router"

import NewTaskModal from "@/components/dashboard/NewTaskModal"
import TaskFilters from "@/components/TaskFilters"
import TaskList from "@/components/TaskList"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { Skeleton } from "@/components/ui/skeleton"
import { useFilterParams } from "@/hooks/useFilterParams"
import { useGetTasks } from "@/hooks/useTasks"
import { useMutateTeam, useTeam } from "@/hooks/useTeams"
import { useGetUser, useGetUsers, type Users } from "@/hooks/useUser"
import type { TaskQueriesType } from "@/pages/ProjectView"
import TeamModal from "@/components/TeamModal"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox"
import { toast, Toaster } from "@/components/ui/toast"

export default function TeamView() {
  const { id } = useParams()
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isTeamOpen, setIsTeamOpen] = useState(false)
  const [isMembersOpen, setIsMembersOpen] = useState(false)

  const taskQueries: TaskQueriesType = {
    page: "1" as string,
    limit: "7",
    tId: id as string | undefined,
    pId: undefined as string | undefined,
    status: undefined as string | undefined,
    priority: undefined as string | undefined,
    uId: undefined as string | undefined,
    tags: undefined as string | undefined,
    ttc: undefined as string | undefined,
  }

  const { searchParams, resetFilter, setFilters, filters } =
    useFilterParams(taskQueries)
  const param = new URLSearchParams(searchParams)

  const { data, isLoading: isTaskLoading } = useGetTasks(param.toString())
  const {
    data: team,
    isLoading: isTeamLoading,
    isFetching,
    isError,
  } = useTeam(id)

  const memberCount = team?.members?.length ?? 0
  const previewMembers = team?.members?.slice(0, 5) ?? []
  const completedTask = data?.tasks?.filter(
    (t) => t.status === "completed"
  ).length

  const isTeamFetching = isTeamLoading || isFetching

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
              <div>Cannot load team metadata.</div>
              <div>Please Try Again Later</div>
            </div>
          </nav>
        </div>
      ) : (
        <>
          <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
            <nav className="flex items-center gap-1.5 text-sm">
              <Link
                to="/teams"
                className="flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <BuildingsIcon weight="duotone" className="size-4" />
                Teams
              </Link>
              <CaretRightIcon
                weight="bold"
                className="size-3.5 text-muted-foreground/50"
              />
              {isTeamFetching ? (
                <Skeleton className="h-3 w-48" />
              ) : (
                <span className="font-medium text-foreground">
                  {team?.name ?? "Team"}
                </span>
              )}
            </nav>

            {isTeamFetching ? (
              <div className="flex items-center gap-2">
                <Skeleton className="h-3 w-25" />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {memberCount} {memberCount === 1 ? "Member" : "Members"}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="ghost" className="p-0" size="icon-sm">
                        <DotsThreeIcon className="size-full text-sidebar-ring" />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setIsMembersOpen(true)}>
                      <UsersIcon weight="duotone" className="size-4" />
                      View Members
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setIsTeamOpen(true)}>
                      <PencilSimpleIcon weight="duotone" />
                      Update
                    </DropdownMenuItem>
                    {/* <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setIsDeleteOpen(true)}
                    >
                      <TrashIcon weight="duotone" />
                      Delete
                    </DropdownMenuItem> */}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>

          <div className="border-b bg-muted/20 px-5 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {isTeamFetching ? (
                <Skeleton className="h-3 w-80" />
              ) : (
                <div className="flex items-center gap-3">
                  <p className="text-sm text-muted-foreground">
                    Tasks and members assigned to{" "}
                    <span className="font-medium text-foreground">
                      {team?.name}
                    </span>
                  </p>
                </div>
              )}

              <div className="flex shrink-0 flex-wrap items-center gap-4 text-xs text-muted-foreground">
                {isError ? (
                  <Skeleton className="h-6 w-24" />
                ) : (
                  <div className="flex items-center gap-2">
                    <UsersIcon weight="duotone" className="size-4" />
                    <div className="flex -space-x-2">
                      {previewMembers.map((member) => {
                        const initials = member.name
                          ?.split(" ")
                          .map((s) => s.charAt(0).toUpperCase())
                          .slice(0, 2)
                          .join("")
                        return (
                          <Avatar
                            key={member._id}
                            className="size-6 ring-2 ring-background"
                            title={member.name}
                          >
                            <AvatarFallback className="text-[9px] font-bold">
                              {initials || "U"}
                            </AvatarFallback>
                          </Avatar>
                        )
                      })}
                      {memberCount > 5 && (
                        <span className="flex size-6 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-muted-foreground ring-2 ring-background">
                          +{memberCount - 5}
                        </span>
                      )}
                    </div>
                  </div>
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
          view="TEAMS"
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

      <NewTaskModal onOpenChange={setTaskModalOpen} open={taskModalOpen} />

      <TeamModal
        open={isTeamOpen}
        onOpenChange={setIsTeamOpen}
        team={team}
        isUpdate={true}
      />

      <TeamMembersDisplay
        open={isMembersOpen}
        onOpenChange={setIsMembersOpen}
        members={team?.members}
        isError={isError}
        teamId={id}
      />

      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <WarningIcon weight="duotone" className="size-5" />
              Delete Team
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {team?.name ?? "this team"}
              </span>
              ? This action cannot be undone.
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
              onClick={() => setIsDeleteOpen(false)}
            >
              Delete Team
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface TeamMembersDisplayProps {
  open: boolean
  isError: boolean
  teamId?: string
  members?: Users[]
  onOpenChange: (open: boolean) => void
}

function TeamMembersDisplay({
  open,
  onOpenChange,
  members,
  isError,
  teamId,
}: TeamMembersDisplayProps) {
  const [value, setValue] = useState<Users[]>([])

  const { data: user } = useGetUser()
  const { data: users } = useGetUsers()
  const { mutate: modifyTeamMembers, isPending } = useMutateTeam()
  const membersValues = new Set(members?.map((m) => m._id))
  const nonMembers = users?.filter((u) => !membersValues.has(u._id))

  function formatName(name: string) {
    return name?.replace(/\b\w/g, (char) => char.toUpperCase())
  }

  function handleTeamMembers() {
    const membersIdArray = members?.map((m) => m._id) ?? []
    const payload = [...value.map((u) => u._id), ...membersIdArray]
    modifyTeamMembers(
      { payload: { members: payload }, teamId, userId: user?._id },
      {
        onSuccess: () => {
          setValue([])
          toast.add({
            title: "Added new team member",
            id: "success",
            timeout: 2500,
            type: "success",
          })
        },
      }
    )
  }

  function handleRemoveMember(id: string) {
    const updatedMembers = (members ?? []).filter((m) => m._id !== id)
    const payload = updatedMembers.map((m) => m._id)
    modifyTeamMembers(
      { payload: { members: payload }, teamId, userId: user?._id },
      {
        onSuccess: () => {
          setValue([])
          toast.add({
            title: "Removed team member",
            id: "success",
            timeout: 2500,
            type: "success",
          })
        },
      }
    )
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="max-h-[90vh] scrollbar-none overflow-y-auto sm:max-w-lg"
          showCloseButton
        >
          <Toaster />
          <DialogHeader>
            Team Members List
            <Combobox
              multiple
              items={nonMembers}
              value={value}
              onValueChange={setValue}
              isItemEqualToValue={(item, selectedItem) =>
                item._id === selectedItem._id
              }
              itemToStringLabel={(user: Users) =>
                `${user.name} (${user.email})`
              }
              itemToStringValue={(user: Users) => user._id}
            >
              <ComboboxChips>
                <ComboboxValue>
                  {value.map((item) => (
                    <ComboboxChip key={item._id}>{item.name}</ComboboxChip>
                  ))}
                </ComboboxValue>
                <ComboboxChipsInput placeholder="Add a new Member" />
              </ComboboxChips>
              <ComboboxContent align="center">
                <ComboboxEmpty>No members found.</ComboboxEmpty>
                <ComboboxList>
                  {(item: Users) => (
                    <ComboboxItem key={item._id} value={item}>
                      {item.name}
                      <Badge
                        variant={"secondary"}
                        className="ms-1.5 text-xs text-muted-foreground"
                      >
                        {item.email}
                      </Badge>
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </DialogHeader>
          <div className="flex flex-wrap gap-1.5">
            {isError ||
              (members && members?.length < 1 && (
                <div className="my-3 flex w-full flex-col items-center text-primary/40 dark:text-blue-200/30">
                  <UsersFourIcon size={26} />
                  Feels lonely here, add new member.
                </div>
              ))}
            {members?.map((m) => {
              const member = formatName(m.name)
              return (
                <div
                  key={m._id}
                  className="w-fit rounded-sm border border-border p-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="ps-1">{member}</div>
                    <Button
                      variant={"ghost"}
                      size={"xs"}
                      onClick={() => handleRemoveMember(m._id)}
                    >
                      <XIcon />
                    </Button>
                  </div>
                  <Badge
                    variant={"secondary"}
                    className="text-xs text-muted-foreground"
                  >
                    {m.email}
                  </Badge>
                </div>
              )
            })}
          </div>
          <DialogFooter>
            <Button
              onClick={handleTeamMembers}
              disabled={value.length < 1 || isPending}
            >
              {!isPending ? (
                <>
                  <PlusIcon /> Add new member
                </>
              ) : (
                <div className="inline-flex" role="status" aria-label="loading">
                  <span
                    className="flex h-6 items-end justify-center"
                    aria-hidden="true"
                  >
                    <span className="pb-px">Loading</span>
                    <span className="ms-0.5 inline-flex items-end gap-px pb-px">
                      <span className="inline-block animate-[spinner-ellipsis_1s_ease-in-out_infinite_0s]">
                        .
                      </span>
                      <span className="inline-block animate-[spinner-ellipsis_1s_ease-in-out_infinite_0.12s]">
                        .
                      </span>
                      <span className="inline-block animate-[spinner-ellipsis_1s_ease-in-out_infinite_0.24s]">
                        .
                      </span>
                    </span>
                  </span>
                  <span className="sr-only">Loading...</span>
                </div>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
