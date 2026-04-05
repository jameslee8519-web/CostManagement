import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

const variants = cva(
  'inline-flex items-center rounded-[var(--radius-sm)] border px-2 py-0.5 text-[11px] font-medium',
  {
    variants: {
      variant: {
        default: 'border-card-border bg-card text-foreground',
        success: 'border-transparent bg-emerald-50 text-success',
        warning: 'border-transparent bg-amber-50 text-warning',
        danger: 'border-transparent bg-red-50 text-destructive',
        muted: 'border-transparent bg-muted/15 text-muted',
        primary: 'border-transparent bg-primary/15 text-primary',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof variants>

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(variants({ variant }), className)} {...props} />
}
