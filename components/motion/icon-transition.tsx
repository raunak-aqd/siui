import type { ReactElement } from "react"

import styles from "./icon-transition.module.css"

type IconTransitionProps = {
  active: boolean
  inactiveIcon: ReactElement
  activeIcon: ReactElement
  scaleOnSwap?: boolean
}

export function IconTransition({ active, inactiveIcon, activeIcon, scaleOnSwap = false }: IconTransitionProps) {
  return (
    <span className={styles.frame} data-slot="icon-transition" data-scale={scaleOnSwap || undefined} aria-hidden="true">
      <span className={styles.layer} data-visible={!active}>{inactiveIcon}</span>
      <span className={styles.layer} data-visible={active}>{activeIcon}</span>
    </span>
  )
}

export function IconRotation({ turned, children }: { turned: boolean; children: ReactElement }) {
  return (
    <span className={styles.frame} data-slot="icon-rotation" aria-hidden="true">
      <span className={styles.rotation} data-turned={turned}>{children}</span>
    </span>
  )
}
