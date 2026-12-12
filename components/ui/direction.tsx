"use client"

import * as React from "react"
import { Direction } from "radix-ui"

type RadixDirectionProps = React.ComponentProps<typeof Direction.DirectionProvider>
type TextDirection = RadixDirectionProps["dir"]

function DirectionProvider({
  dir,
  direction,
  children,
}: Omit<RadixDirectionProps, "dir"> & (
  | { dir: TextDirection; direction?: TextDirection }
  | { dir?: TextDirection; direction: TextDirection }
)) {
  return (
    <Direction.DirectionProvider dir={direction ?? dir}>
      {children}
    </Direction.DirectionProvider>
  )
}

const useDirection = Direction.useDirection

export { DirectionProvider, useDirection }
