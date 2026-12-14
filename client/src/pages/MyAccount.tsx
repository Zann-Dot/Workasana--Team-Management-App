import { useState } from "react"
import {
    BuildingsIcon,
    CalendarBlankIcon,
    CheckIcon,
    EnvelopeSimpleIcon,
    LockKeyIcon,
    PencilSimpleIcon,
    SignOutIcon,
    UserCircleIcon,
    UserIcon,
    WarningIcon,
    XIcon,
} from "@phosphor-icons/react"
import { cn } from "cn"
import { format } from "date-fns"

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
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useGetUser, useLogout, useModifyUser } from "@/hooks/useUser"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useMain } from "@/context/mainContext"
import { toast } from "@/components/ui/toast"
import { useNavigate } from "react-router"
import AlertDialog from "@/components/AlertDialog"

type EditableField = "name" | "email" | "team" | "password"

function getInitials(name?: string): string {
    if (!name) return "U"
    return name
        .split(" ")
        .map((part) => part.charAt(0).toUpperCase())
        .slice(0, 2)
        .join("")
}

function formatDate(date?: string | Date): string {
    if (!date) return "—"
    return format(new Date(date), "MMM dd, yyyy")
}

export default function MyAccount() {
    const navigate = useNavigate()
    const [editingField, setEditingField] = useState<EditableField | null>(null)
    const [draftValue, setDraftValue] = useState("")
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)

    const { setAlert, setError } = useMain()
    const { data: user, isLoading, isError, isFetching } = useGetUser()
    const { mutate: logout } = useLogout()

    const isUserDetailsLoading = isLoading || isFetching
    const toggleEdit = (field: EditableField, currentValue: string) => {
        if (editingField === field) {
            setEditingField(null)
            setDraftValue("")
            return
        }
        setEditingField(field)
        setDraftValue(currentValue)
    }

    const handleCancel = () => {
        setEditingField(null)
        setDraftValue("")
    }

    const teamName =
        typeof user?.team === "object" && user?.team !== null
            ? user.team.name
            : "—"

    function handleLogout() {
        logout(undefined, {
            onSuccess: (data) => {
                localStorage.removeItem("isLoggedIn")
                setIsDeleteOpen(!data.success)
                setAlert({ open: data.success, type: "success", message: data.message })
                setTimeout(() => {
                    // navigate("/")
                }, 1500)
            },
        })
    }

    return (
        <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
            <AlertDialog />
            <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur">
                <div className="flex items-center gap-2">
                    <UserCircleIcon
                        weight="duotone"
                        className="size-4 text-primary dark:text-blue-400"
                    />
                    <h1 className="text-sm font-semibold text-foreground">
                        My Account
                    </h1>
                </div>

                <Button
                    variant="destructive"
                    size="sm"
                    type="button"
                    className="gap-1.5 text-xs"
                    onClick={() => setIsDeleteOpen(true)}
                >
                    <SignOutIcon weight="bold" className="size-3.5" />
                    Logout
                </Button>
            </div>

            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-5">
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
                                    Unable to load account details
                                </p>
                                <p className="max-w-xs text-xs text-muted-foreground">
                                    Something went wrong while fetching your profile.
                                    Please try again later.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <Card>
                            <CardContent className="flex flex-col items-start gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-4">
                                    {isUserDetailsLoading ? (
                                        <Skeleton className="size-14 shrink-0 rounded-full" />
                                    ) : (
                                        <Avatar className="size-14 ring-2 ring-primary/15 ring-offset-2 ring-offset-background">
                                            <AvatarFallback className="bg-primary/10 text-base font-bold text-primary dark:text-blue-400">
                                                {getInitials(user?.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                    )}

                                    <div className="flex flex-col gap-1">
                                        {isUserDetailsLoading ? (
                                            <>
                                                <Skeleton className="h-5 w-40" />
                                                <Skeleton className="h-3.5 w-52" />
                                            </>
                                        ) : (
                                            <>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h2 className="text-lg font-semibold text-foreground">
                                                        {user?.name}
                                                    </h2>
                                                    <Badge
                                                        variant="secondary"
                                                        className="text-[10px]"
                                                    >
                                                        {teamName}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {user?.email}
                                                </p>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {!isUserDetailsLoading && (
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <CalendarBlankIcon
                                            weight="duotone"
                                            className="size-4"
                                        />
                                        <span>
                                            Joined {formatDate(user?.createdAt)}
                                        </span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="border-b pb-4">
                                <CardTitle className="text-base">
                                    Account Information
                                </CardTitle>
                                <CardDescription>
                                    Manage your personal details and account settings
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="flex flex-col divide-y p-0">
                                <AccountFieldRow
                                    icon={
                                        <BuildingsIcon
                                            weight="duotone"
                                            className="size-4 text-muted-foreground"
                                        />
                                    }
                                    label="Team"
                                    value={teamName}
                                    placeholder="Enter team name"
                                    loading={isUserDetailsLoading}
                                    isEditing={false}
                                    draftValue={draftValue}
                                    onDraftChange={setDraftValue}
                                    isTeam={true}
                                    onEditClick={() =>
                                        toggleEdit(
                                            "team",
                                            teamName === "—" ? "" : teamName
                                        )
                                    }
                                    onCancel={handleCancel}
                                />

                                <AccountFieldRow
                                    icon={
                                        <UserIcon
                                            weight="duotone"
                                            className="size-4 text-muted-foreground"
                                        />
                                    }
                                    label="Full Name"
                                    inputType="name"
                                    value={user?.name ?? "—"}
                                    placeholder="Enter your full name"
                                    loading={isUserDetailsLoading}
                                    isEditing={editingField === "name"}
                                    draftValue={draftValue}
                                    onDraftChange={setDraftValue}
                                    onEditClick={() =>
                                        toggleEdit("name", user?.name ?? "")
                                    }
                                    onCancel={handleCancel}
                                />

                                <AccountFieldRow
                                    icon={
                                        <EnvelopeSimpleIcon
                                            weight="duotone"
                                            className="size-4 text-muted-foreground"
                                        />
                                    }
                                    label="Email Address"
                                    value={user?.email ?? "—"}
                                    placeholder="Enter your email address"
                                    inputType="email"
                                    loading={isUserDetailsLoading}
                                    isEditing={editingField === "email"}
                                    draftValue={draftValue}
                                    onDraftChange={setDraftValue}
                                    onEditClick={() =>
                                        toggleEdit("email", user?.email ?? "")
                                    }
                                    onCancel={handleCancel}
                                />

                                <AccountFieldRow
                                    icon={
                                        <LockKeyIcon
                                            weight="duotone"
                                            className="size-4 text-muted-foreground"
                                        />
                                    }
                                    label="Password"
                                    value="••••••••••••"
                                    placeholder="Enter new password"
                                    inputType="password"
                                    loading={isUserDetailsLoading}
                                    isEditing={editingField === "password"}
                                    draftValue={draftValue}
                                    onDraftChange={setDraftValue}
                                    onEditClick={() => toggleEdit("password", "")}
                                    onCancel={handleCancel}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="flex flex-col gap-3 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-2">
                                    <span>Account ID:</span>
                                    {isUserDetailsLoading ? (
                                        <Skeleton className="h-3.5 w-36" />
                                    ) : (
                                        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                                            {user?._id ?? "—"}
                                        </code>
                                    )}
                                </div>

                                <Separator className="sm:hidden" />

                                <div className="flex items-center gap-1.5">
                                    <span>Last Updated:</span>
                                    {isUserDetailsLoading ? (
                                        <Skeleton className="h-3.5 w-24" />
                                    ) : (
                                        <span className="font-medium text-foreground">
                                            {formatDate(user?.updatedAt)}
                                        </span>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>

            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent className="sm:max-w-md" showCloseButton={false}>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-destructive">
                            <WarningIcon weight="duotone" className="size-5" />
                            Logging out {user?.name ?? "user"}
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to logout?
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
                            onClick={handleLogout}
                        >
                            Yes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function AccountFieldRow({
    icon,
    label,
    value,
    placeholder,
    inputType = "text",
    loading,
    isEditing,
    draftValue,
    onDraftChange,
    onEditClick,
    onCancel,
    isTeam = false
}: {
    icon: React.ReactNode
    label: string
    value: string
    placeholder: string
    inputType?: string
    loading: boolean
    isEditing: boolean
    isTeam?: boolean
    draftValue: string
    onDraftChange: (value: string) => void
    onEditClick: () => void
    onCancel: () => void
}) {
    const { data: user } = useGetUser()
    const userId = user?._id
    const { mutate } = useModifyUser(userId)

    function handleUserUpdate() {
        const payload = { [inputType]: draftValue }
        mutate(payload)
    }
    return (
        <div className="px-5 py-4">
            <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/60">
                        {icon}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-xs font-medium text-muted-foreground">
                            {label}
                        </span>
                        {loading ? (
                            <Skeleton className="mt-1 h-4 w-44" />
                        ) : (
                            <span className="truncate text-sm font-medium text-foreground">
                                {value}
                            </span>
                        )}
                    </div>
                </div>

                {!isTeam && (
                    <Button
                        variant={isEditing ? "secondary" : "outline"}
                        size="sm"
                        type="button"
                        disabled={loading}
                        onClick={onEditClick}
                        className="shrink-0 gap-1.5 text-xs"
                    >
                        {isEditing ? (
                            <>
                                <XIcon weight="bold" className="size-3.5" />
                                Close
                            </>
                        ) : (
                            <>
                                <PencilSimpleIcon weight="duotone" className="size-3.5" />
                                Edit
                            </>
                        )}
                    </Button>
                )}
            </div>

            <div
                className={cn(
                    "grid transition-all duration-300 ease-in-out",
                    isEditing
                        ? "mt-3 grid-rows-[1fr] opacity-100"
                        : "mt-0 grid-rows-[0fr] opacity-0 pointer-events-none"
                )}
            >
                <div className="overflow-hidden">
                    <div className="flex flex-col gap-2 rounded-lg border bg-muted/20 p-3 sm:flex-row sm:items-center">
                        <Input
                            type={inputType}
                            value={draftValue}
                            onChange={(e) => onDraftChange(e.target.value)}
                            placeholder={placeholder}
                            className="h-8 flex-1 bg-background text-xs"
                        />
                        <div className="flex shrink-0 items-center justify-end gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                type="button"
                                onClick={onCancel}
                                className="h-8 text-xs"
                            >
                                Cancel
                            </Button>
                            <Button
                                size="sm"
                                type="button"
                                className="h-8 gap-1 text-xs"
                                onClick={handleUserUpdate}
                            >
                                <CheckIcon weight="bold" className="size-3.5" />
                                Save
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
