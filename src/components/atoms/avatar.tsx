"use client"

import * as React from "react"
import { cn } from "cn"
import { Avatar as AvatarPrimitive } from "radix-ui"

// From the Kalka Avatar (Components page): Size Sm 24 / Md 32 / Lg 40 px, bound to the
// size/avatar-sm, -md and -lg tokens (Tailwind size-avatar-sm, size-avatar, size-avatar-lg);
// Content Image or Initials. The initials fallback shows while the image loads, when it fails,
// and when there is no image.
function Avatar({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
  /** sm = Kalka Sm (24 px), default = Md (32 px), lg = Lg (40 px). */
  size?: "default" | "sm" | "lg"
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex size-avatar shrink-0 overflow-hidden rounded-full select-none data-[size=lg]:size-avatar-lg data-[size=sm]:size-avatar-sm",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <>
      <AvatarPrimitive.Image
        data-slot="avatar-image"
        className={cn("aspect-square size-full object-cover", className)}
        {...props}
      />
      {/* Hairline on the photo only, so it doesn't melt into a ground of the same tone. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden rounded-full border border-border group-has-data-[slot=avatar-image]/avatar:block"
      />
    </>
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-primary-subtle text-sm leading-5 font-semibold text-primary-text group-data-[size=lg]/avatar:text-base group-data-[size=lg]/avatar:leading-6 group-data-[size=sm]/avatar:text-xs group-data-[size=sm]/avatar:leading-4",
        className
      )}
      {...props}
    />
  )
}

/** Overlapping avatars. Put the avatars first, then an AvatarGroupCount for the rest. */
function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
        className
      )}
      {...props}
    />
  )
}

/** "+N" after the last avatar in a group. Takes the group's avatar size. */
function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-avatar shrink-0 items-center justify-center rounded-full bg-muted text-sm leading-5 font-semibold text-muted-foreground ring-2 ring-background group-has-data-[size=lg]/avatar-group:size-avatar-lg group-has-data-[size=lg]/avatar-group:text-base group-has-data-[size=sm]/avatar-group:size-avatar-sm group-has-data-[size=sm]/avatar-group:text-xs",
        className
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount }
