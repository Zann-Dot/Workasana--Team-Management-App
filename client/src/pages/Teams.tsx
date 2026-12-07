import {
   ArrowRightIcon,
   BuildingsIcon,
   PlusIcon,
   UsersIcon,
   WarningIcon,
} from "@phosphor-icons/react"
import { Link } from "react-router"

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
import { Skeleton } from "@/components/ui/skeleton"
import { useTeams, type Teams as TeamType } from "@/hooks/useTeams"
import { useGetUsersForTeam } from "@/hooks/useUser"
import { useState } from "react"
import TeamModal from "@/components/TeamModal"

export default function Teams() {
   const [open, setOpen] = useState(false)
   const { data: teams, isLoading, isError } = useTeams()

   return (
      <>
         <TeamModal open={open} onOpenChange={setOpen} />
         <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
            <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
               <div className="flex items-center gap-2">
                  <BuildingsIcon
                     weight="duotone"
                     className="size-4 text-primary dark:text-blue-400"
                  />
                  <h1 className="text-sm font-semibold text-foreground">Teams</h1>
                  {!isLoading && !isError && teams && (
                     <Badge variant="secondary" className="text-[10px]">
                        {teams.length}
                     </Badge>
                  )}
               </div>

               <Button
                  onClick={() => setOpen(true)}
                  size="sm"
                  type="button"
                  className="gap-1.5 text-xs"
               >
                  <PlusIcon weight="bold" className="size-3.5" />
                  Create New Team
               </Button>
            </div>

            <div className="mx-auto flex w-full flex-1 flex-col gap-5 p-5">
               {isLoading ? (
                  <TeamsSkeleton />
               ) : isError ? (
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
                              Unable to load teams
                           </p>
                           <p className="max-w-xs text-xs text-muted-foreground">
                              Something went wrong while fetching teams. Please try again
                              later.
                           </p>
                        </div>
                     </CardContent>
                  </Card>
               ) : !teams || teams.length === 0 ? (
                  <Card>
                     <CardContent className="flex flex-col items-center gap-3 py-20 text-center text-muted-foreground">
                        <BuildingsIcon
                           weight="duotone"
                           className="size-12 text-primary/25"
                        />
                        <p className="text-sm font-medium text-foreground">
                           No teams yet
                        </p>
                        <p className="max-w-xs text-xs">
                           Create your first team using the{" "}
                           <span className="font-medium text-foreground">
                              Create New Team
                           </span>{" "}
                           button above.
                        </p>
                     </CardContent>
                  </Card>
               ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                     {teams.map((team) => (
                        <TeamCard key={team._id} team={team} />
                     ))}
                  </div>
               )}
            </div>
         </div>
      </>
   )
}

function TeamCard({ team }: { team: TeamType }) {
   const { data: members, isLoading } = useGetUsersForTeam(team._id)
   const memberCount = members?.length ?? 0
   const previewMembers = members?.slice(0, 4) ?? []

   return (
      <Link to={`/teams/${team._id}`} className="group block">
         <Card className="h-full transition-all duration-150 hover:border-primary/40 hover:shadow-md">
            <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3">
               <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/15">
                     <BuildingsIcon
                        weight="duotone"
                        className="size-5 text-primary dark:text-blue-400"
                     />
                  </div>
                  <div className="flex flex-col gap-0.5">
                     <CardTitle className="text-base transition-colors group-hover:text-primary dark:group-hover:text-blue-400">
                        {team.name}
                     </CardTitle>
                     <CardDescription className="text-xs">
                        View team details &amp; members
                     </CardDescription>
                  </div>
               </div>

               <ArrowRightIcon
                  weight="bold"
                  className="size-4 shrink-0 text-muted-foreground/50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary dark:group-hover:text-blue-400"
               />
            </CardHeader>

            <CardContent className="flex items-center justify-between border-t pt-3.5">
               <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <UsersIcon weight="duotone" className="size-4" />
                  {isLoading ? (
                     <Skeleton className="h-3.5 w-20" />
                  ) : (
                     <span>
                        <span className="font-semibold text-foreground">
                           {memberCount}
                        </span>{" "}
                        {memberCount === 1 ? "Member" : "Members"}
                     </span>
                  )}
               </div>

               {isLoading ? (
                  <div className="flex -space-x-2">
                     <Skeleton className="size-6 rounded-full ring-2 ring-background" />
                     <Skeleton className="size-6 rounded-full ring-2 ring-background" />
                  </div>
               ) : (
                  <div className="flex items-center -space-x-2">
                     {previewMembers.map((member) => {
                        const initials = member.name
                           .split(" ")
                           .map((part) => part.charAt(0).toUpperCase())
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
                     {memberCount > 4 && (
                        <span className="flex size-6 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-muted-foreground ring-2 ring-background">
                           +{memberCount - 4}
                        </span>
                     )}
                  </div>
               )}
            </CardContent>
         </Card>
      </Link>
   )
}

function TeamsSkeleton() {
   return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
         {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx}>
               <CardHeader className="flex flex-row items-center gap-3 pb-3">
                  <Skeleton className="size-10 shrink-0 rounded-lg" />
                  <div className="flex flex-1 flex-col gap-1.5">
                     <Skeleton className="h-4 w-32" />
                     <Skeleton className="h-3 w-40" />
                  </div>
               </CardHeader>
               <CardContent className="flex items-center justify-between border-t pt-3.5">
                  <Skeleton className="h-3.5 w-20" />
                  <div className="flex -space-x-2">
                     <Skeleton className="size-6 rounded-full ring-2 ring-background" />
                     <Skeleton className="size-6 rounded-full ring-2 ring-background" />
                     <Skeleton className="size-6 rounded-full ring-2 ring-background" />
                  </div>
               </CardContent>
            </Card>
         ))}
      </div>
   )
}
