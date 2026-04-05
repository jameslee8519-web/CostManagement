import { Badge } from '@/components/ui/badge'

export function projectStatusBadgeVariant(status: string | null | undefined): 'default' | 'success' | 'warning' | 'muted' | 'primary' {
  switch (status) {
    case '進行中':
      return 'success'
    case '完了':
      return 'muted'
    case '計画中':
      return 'primary'
    case '保留':
      return 'warning'
    default:
      return 'default'
  }
}

export function ProjectStatusBadge({ status }: { status: string | null | undefined }) {
  const v = projectStatusBadgeVariant(status)
  return <Badge variant={v}>{status ?? '—'}</Badge>
}

export function actualStatusBadgeVariant(status: string | null | undefined): 'default' | 'success' | 'warning' | 'danger' {
  switch (status) {
    case '確定':
      return 'success'
    case '未確認':
      return 'warning'
    case '異常':
      return 'danger'
    default:
      return 'default'
  }
}

export function ActualStatusBadge({ status }: { status: string | null | undefined }) {
  return <Badge variant={actualStatusBadgeVariant(status)}>{status ?? '—'}</Badge>
}
