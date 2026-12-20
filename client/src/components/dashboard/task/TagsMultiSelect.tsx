import { useState } from "react"
import { CheckIcon, PlusIcon, TagIcon, XIcon } from "@phosphor-icons/react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTags } from "@/hooks/useTags"

export interface TagsMultiSelectProps {
   tags: string[]
   onChange: (tags: string[]) => void
}

export default function TagsMultiSelect({
   tags,
   onChange,
}: TagsMultiSelectProps) {
   const [customTagInput, setCustomTagInput] = useState("")
   const { data: presets } = useTags()

   const toggleTag = (tag: string) => {
      if (tags.includes(tag)) {
         onChange(tags.filter((t) => t !== tag))
      } else {
         onChange([...tags, tag])
      }
   }

   const addCustomTag = () => {
      const trimmed = customTagInput
         .trim()
         .replace(/\b\w/g, (char) => char.toUpperCase())
      if (trimmed && !tags.includes(trimmed)) {
         onChange([...tags, trimmed])
         setCustomTagInput("")
      }
   }

   const tagSet = new Set(presets?.map((tag) => tag.name))

   return (
      <div className="space-y-2">
         <div className="flex flex-wrap items-center gap-1.5">
            {presets?.map((preset) => {
               const active = tags.includes(preset.name)
               return (
                  <button
                     key={preset._id}
                     type="button"
                     onClick={() => toggleTag(preset.name)}
                     className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all",
                        active
                           ? "border-primary/40 bg-primary/10 text-primary shadow-xs dark:text-blue-500"
                           : "border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                     )}
                  >
                     <TagIcon
                        weight={active ? "fill" : "regular"}
                        className="size-3"
                     />
                     {preset.name}
                     {active ? (
                        <CheckIcon weight="bold" className="size-2.5" />
                     ) : (
                        <PlusIcon weight="bold" className="size-2.5 opacity-60" />
                     )}
                  </button>
               )
            })}

            {tags
               .filter((t) => !tagSet?.has(t))
               .map((custom) => (
                  <span
                     key={custom}
                     className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary shadow-xs"
                  >
                     <TagIcon weight="fill" className="size-3" />
                     {custom}
                     <button
                        type="button"
                        onClick={() => toggleTag(custom)}
                        className="rounded-full p-0.5 hover:bg-primary/20"
                     >
                        <XIcon weight="bold" className="size-2.5" />
                     </button>
                  </span>
               ))}
         </div>

         <div className="flex items-center gap-2 pt-0.5">
            <div className="relative flex-1">
               <TagIcon
                  weight="duotone"
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
               />
               <Input
                  type="text"
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  onKeyDown={(e) => {
                     if (e.key === "Enter") {
                        e.preventDefault()
                        addCustomTag()
                     }
                  }}
                  placeholder="Or type a custom tag and press Enter..."
                  className="h-8 pl-8 text-xs"
               />
            </div>
            <Button
               type="button"
               variant="outline"
               size="sm"
               onClick={addCustomTag}
               disabled={!customTagInput.trim()}
               className="h-8 text-xs"
            >
               Add Tag
            </Button>
         </div>
      </div>
   )
}
