import { useCallback, useEffect, useMemo, useState } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { apiGet } from '@/lib/api'
import { cn } from '@/lib/utils'
import { ActualStatusBadge, actualStatusBadgeVariant } from '@/lib/project-status-badge'
import type { ActualRow, Lookups, PageResponse, ProjectListItem } from '@/types/domain'

export function ActualsPage() {
  const [lookups, setLookups] = useState<Lookups | null>(null)
  const [projects, setProjects] = useState<ProjectListItem[]>([])
  const [projectId, setProjectId] = useState('')
  const [personId, setPersonId] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState<PageResponse<ActualRow> | null>(null)

  const load = useCallback(async () => {
    const p = new URLSearchParams({ page: String(page), size: '40' })
    if (projectId) p.set('projectId', projectId)
    if (personId) p.set('personId', personId)
    if (status) p.set('status', status)
    const res = await apiGet<PageResponse<ActualRow>>(`/api/actuals?${p}`)
    setData(res)
  }, [page, projectId, personId, status])

  useEffect(() => {
    void apiGet<Lookups>('/api/lookups').then(setLookups)
    void apiGet<PageResponse<ProjectListItem>>('/api/projects?page=0&size=200').then((r) => setProjects(r.content))
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const summary = useMemo(() => {
    const rows = data?.content ?? []
    const totalHours = rows.reduce((s, r) => s + (r.hours ?? 0), 0)
    const abnormal = rows.filter((r) => r.status === '異常').length
    const pending = rows.filter((r) => r.status === '未確認').length
    return { totalHours, abnormal, pending }
  }, [data])

  const rows = data?.content ?? []

  function rowBg(s: string | null | undefined) {
    const v = actualStatusBadgeVariant(s)
    if (v === 'danger') return 'bg-red-50/80'
    if (v === 'warning') return 'bg-amber-50/60'
    if (v === 'success') return 'bg-emerald-50/40'
    return ''
  }

  return (
    <div>
      <PageHeader
        title="実績（工数登録）"
        description="日次の実績工数を一覧・集計します。"
        crumbs={[{ label: '実績' }]}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-[11px] text-muted">表示中の合計工数</p>
            <p className="text-xl font-semibold tabular-nums">{summary.totalHours.toFixed(1)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-[11px] text-muted">異常件数</p>
            <p className="text-xl font-semibold text-destructive tabular-nums">{summary.abnormal}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-[11px] text-muted">未確認件数</p>
            <p className="text-xl font-semibold tabular-nums text-amber-800">{summary.pending}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-4">
        <CardContent className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <Label>プロジェクト</Label>
            <Select value={projectId || '__all'} onValueChange={(v) => { setProjectId(v === '__all' ? '' : v); setPage(0) }}>
              <SelectTrigger>
                <SelectValue placeholder="すべて" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">すべて</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>要員</Label>
            <Select value={personId || '__all'} onValueChange={(v) => { setPersonId(v === '__all' ? '' : v); setPage(0) }}>
              <SelectTrigger>
                <SelectValue placeholder="すべて" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">すべて</SelectItem>
                {(lookups?.persons ?? []).map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>状態</Label>
            <Select value={status || '__all'} onValueChange={(v) => { setStatus(v === '__all' ? '' : v); setPage(0) }}>
              <SelectTrigger>
                <SelectValue placeholder="すべて" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">すべて</SelectItem>
                <SelectItem value="確定">確定</SelectItem>
                <SelectItem value="未確認">未確認</SelectItem>
                <SelectItem value="異常">異常</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button type="button" variant="secondary" size="sm" onClick={() => void load()}>
              再読込
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <p className="p-6 text-center text-[13px] text-muted">該当する実績がありません。</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>日付</TableHead>
                  <TableHead>要員</TableHead>
                  <TableHead>プロジェクト</TableHead>
                  <TableHead>工数</TableHead>
                  <TableHead>フェーズ</TableHead>
                  <TableHead>状態</TableHead>
                  <TableHead>備考</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id} className={cn(rowBg(r.status))}>
                    <TableCell className="whitespace-nowrap">{r.date}</TableCell>
                    <TableCell>{r.personName}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{r.projectName}</TableCell>
                    <TableCell className="tabular-nums">{r.hours}</TableCell>
                    <TableCell>{r.phase ?? '—'}</TableCell>
                    <TableCell>
                      <ActualStatusBadge status={r.status} />
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-[12px]">{r.notes ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {data && data.totalPages > 1 ? (
        <div className="mt-3 flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
            前へ
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={page >= data.totalPages - 1} onClick={() => setPage((p) => p + 1)}>
            次へ
          </Button>
        </div>
      ) : null}
    </div>
  )
}
