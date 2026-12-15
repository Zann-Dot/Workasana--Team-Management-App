import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "./ui/dialog"
import { Field, FieldGroup, FieldLabel } from "./ui/field"
import { Input } from "./ui/input"
import { Button } from "./ui/button"
import { BuildingsIcon } from "@phosphor-icons/react"
import { cn } from "cn"
import { useMutateTeam, type Teams } from "@/hooks/useTeams"
import { Spinner } from "./ui/spinner"
import { Toaster } from "./ui/toast"
interface TeamModalProps {
    open: boolean
    team?: Teams
    isUpdate?: boolean
    onOpenChange: (open: boolean) => void
}
export default function TeamModal({
    team,
    open,
    onOpenChange,
    isUpdate = false,
}: TeamModalProps) {
    const { mutate, isPending } = useMutateTeam()

    function handleSubmit(fd: FormData) {
        const name = fd.get("name") as string
        const description = fd.get("description") as string
        const payload = isUpdate
            ? { name, description }
            : description
                ? { name, description }
                : { name }

        mutate(
            { payload, teamId: team?._id ?? undefined },
            {
                onSuccess: () => onOpenChange(false),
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
                    <form action={handleSubmit} className="flex flex-col gap-6">
                        <DialogHeader>
                            <div className="flex items-center gap-3">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <BuildingsIcon
                                        weight="duotone"
                                        className="size-4 text-primary dark:text-blue-400"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <DialogTitle>
                                            {isUpdate ? "Update Team" : "New Team"}
                                        </DialogTitle>
                                    </div>
                                    <DialogDescription>
                                        {isUpdate ? "Update" : "Fill in"} the details below{" "}
                                        {isUpdate ? "" : "to create a new team."}
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="-mx-6 h-px bg-border" />

                        <FieldGroup className="gap-5">
                            <Field className="gap-1.5">
                                <FieldLabel htmlFor="team-name">Team name</FieldLabel>
                                <div className="relative">
                                    <Input
                                        key="name"
                                        id="team-name"
                                        type="text"
                                        name="name"
                                        defaultValue={isUpdate ? team?.name : ""}
                                        placeholder="e.g. Marketing"
                                        required
                                    />
                                </div>
                            </Field>

                            <Field className="gap-1.5">
                                <div className="flex items-center justify-between">
                                    <FieldLabel htmlFor="team-desc">Description</FieldLabel>
                                    <span className="text-xs text-muted-foreground">Optional</span>
                                </div>
                                <textarea
                                    key="description"
                                    id="team-desc"
                                    name="description"
                                    rows={3}
                                    defaultValue={isUpdate ? team?.description : ""}
                                    placeholder="Briefly describe the team's goals, scope, or any important context..."
                                    className={cn(
                                        "w-full resize-none rounded-md border border-input bg-transparent px-2.5 py-2 text-sm shadow-xs",
                                        "transition-[color,box-shadow] outline-none placeholder:text-muted-foreground",
                                        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                                        "dark:bg-input/30"
                                    )}
                                />
                            </Field>
                        </FieldGroup>

                        <div className="-mx-6 h-px bg-border" />
                        <DialogFooter>
                            <Button
                                variant="outline"
                                size="sm"
                                type="button"
                                onClick={() => onOpenChange(false)}
                            >
                                Cancel
                            </Button>
                            <Button disabled={isPending} size="sm" type="submit">
                                {isPending ? (
                                    <Spinner />
                                ) : (
                                    `${isUpdate ? "Update Project" : "Create Project"} `
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    )
}
