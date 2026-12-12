"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input, TextFieldHaloStyles } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

const inputGroupControlClassName = cn(
  "w-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-0 text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm",
  "focus-visible:outline-none! disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted-foreground"
)

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <>
      <TextFieldHaloStyles />
      <div
        data-slot="input-group"
        role="group"
        className={cn(
          "group/input-group relative flex h-10 w-full min-w-0 items-center gap-2 rounded-md border border-input/80 bg-background px-3 text-foreground transition-none",
          "has-[>[data-input-group-control]:focus-visible]:outline-2 has-[>[data-input-group-control]:focus-visible]:-outline-offset-1 has-[>[data-input-group-control]:focus-visible]:outline-[color:var(--siui-field-focus,var(--primary))] has-[>[data-input-group-control]:focus-visible]:border-[color:var(--siui-field-focus,var(--primary))]",
          "motion-safe:has-[>[data-input-group-control]:focus-visible]:animate-[siui-field-halo_var(--siui-duration-normal)_var(--siui-ease)] forced-colors:animate-none!",
          "has-[>[data-input-group-control][aria-invalid=true]]:border-dashed has-[>[data-input-group-control][aria-invalid=true]]:border-destructive has-[>[data-input-group-control]:disabled]:bg-muted",
          "forced-colors:border-[ButtonText] forced-colors:has-[>[data-input-group-control]:focus-visible]:outline-[Highlight] forced-colors:has-[>[data-input-group-control]:focus-visible]:border-[Highlight] forced-colors:has-[>[data-input-group-control]:disabled]:border-[GrayText]",
          "has-[>[data-align^=block-]]:h-auto has-[>[data-align^=block-]]:flex-col has-[>textarea]:h-auto",
          className
        )}
        {...props}
      />
    </>
  )
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start":
          "order-first has-[>button]:ms-[-0.3rem] has-[>kbd]:ms-[-0.15rem]",
        "inline-end":
          "order-last has-[>button]:me-[-0.3rem] has-[>kbd]:me-[-0.15rem]",
        "block-start":
          "order-first w-full justify-start pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
        "block-end":
          "order-last w-full justify-start pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 text-sm shadow-none",
  {
    variants: {
      size: {
        xs: "h-6 gap-1 rounded-[calc(var(--radius)-3px)] px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
        sm: "",
        "icon-xs":
          "size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  }
)

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      data-input-group-control=""
      className={cn(
        inputGroupControlClassName,
        "h-full",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      data-input-group-control=""
      className={cn(
        inputGroupControlClassName,
        "resize-none",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
  inputGroupControlClassName,
}
