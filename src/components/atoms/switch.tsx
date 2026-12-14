"use client"

import * as React from "react"
import { cn } from "cn"
import { Switch as SwitchPrimitive } from "radix-ui"

/**
 * The default size is the Kalka Switch; `sm` has no Kalka design and is for dense layouts.
 * The focus ring sits 2 px off the track, as on Button: in Dark the ring and the "on"
 * track are the same colour, so a ring touching the track can't be seen.
 */
function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full bg-field p-0.5 transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) after:absolute after:-inset-x-3 after:-inset-y-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid motion-reduce:transition-none data-[size=default]:h-6 data-[size=default]:w-11 data-[size=sm]:h-4 data-[size=sm]:w-7 data-unchecked:enabled:hover:bg-field-hover data-checked:enabled:bg-primary data-checked:enabled:hover:bg-primary-hover disabled:pointer-events-none disabled:bg-disabled",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-card transition-transform duration-(--mz-duration-fast) ease-(--mz-easing-standard) group-disabled/switch:bg-disabled-foreground group-data-[size=default]/switch:size-5 group-data-[size=sm]/switch:size-3 motion-reduce:transition-none group-data-[size=default]/switch:data-checked:translate-x-5 group-data-[size=sm]/switch:data-checked:translate-x-3"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
