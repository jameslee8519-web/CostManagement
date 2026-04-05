import { LayoutGrid, Search, Star, Table2 } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { apiGet, apiSend } from '@/lib/api'
import { ProjectStatusBadge } from '@/lib/project-status-badge'
import type { Lookups, PageResponse, ProjectListItem } from '@/types/domain'

export function ProjectsPage() {
  const [view, setView] = useState<'card' | 'table'>('table')
  const [name, setName] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [projectStatus, setProjectStatus] = useState('')
  const [ownerId, setOwnerId] = useState('')
  const [lookups, setLookups] = useState<Lookups | null>(null)
  const [page, setPage] = useState(0)
  const [data, setData] = useState<PageResponse<ProjectListItem> | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams({ page: String(page), size: '12' })
      if (name.trim()) p.set('name', name.trim())
      if (customerId) p.set('customerId', customerId)
      if (projectStatus) p.set('projectStatus', projectStatus)
      if (ownerId) p.set('ownerId', ownerId)
      const res = await apiGet<PageResponse<ProjectListItem>>(`/api/projects?${p}`)
      setData(res)
    } finally {
      setLoading(false)
    }
  }, [page, name, customerId, projectStatus, ownerId])

  useEffect(() => {
    void apiGet<Lookups>('/api/lookups').then(setLookups)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function toggleFavorite(id: number, favorited: boolean) {
    await apiSend(`/api/projects/${id}/favorite`, 'POST', { favorited: !favorited })
    await load()
  }

  const rows = data?.content ?? []

  return (
    <div>
      <PageHeader
        title="プロジェクト"
        description="プロジェクト一覧をカードまたは表で表示します。"
        crumbs={[{ label: 'プロジェクト' }]}
        actions={
          <div className="flex gap-1">
            <Button type="button" variant={view === 'table' ? 'default' : 'secondary'} size="sm" onClick={() => setView('table')}>
              <Table2 className="h-3.5 w-3.5" />
              表
            </Button>
            <Button type="button" variant={view === 'card' ? 'default' : 'secondary'} size="sm" onClick={() => setView('card')}>
              <LayoutGrid className="h-3.5 w-3.5" />
              カード
            </Button>
          </div>
        }
      />

      <Card className="mb-4">
        <CardContent className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
          <FilterField label="プロジェクト名">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <Input
                className="pl-8"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setPage(0)
                }}
                placeholder="部分一致"
              />
            </div>
          </FilterField>
          <FilterField label="顧客">
            <Select value={customerId || '__all'} onValueChange={(v) => { setCustomerId(v === '__all' ? '' : v); setPage(0) }}>
              <SelectTrigger>
                <SelectValue placeholder="すべて" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">すべて</SelectItem>
                {(lookups?.customers ?? []).map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>
          <FilterField label="状態">
            <Select value={projectStatus || '__all'} onValueChange={(v) => { setProjectStatus(v === '__all' ? '' : v); setPage(0) }}>
              <SelectTrigger>
                <SelectValue placeholder="すべて" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">すべて</SelectItem>
                {(lookups?.projectStatuses ?? []).map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>
          <FilterField label="責任者">
            <Select value={ownerId || '__all'} onValueChange={(v) => { setOwnerId(v === '__all' ? '' : v); setPage(0) }}>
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
          </FilterField>
          <div className="flex items-end sm:col-span-2 lg:col-span-4">
            <Button type="button" variant="secondary" size="sm" onClick={() => void load()}>
              絞り込み
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-[13px] text-muted">該当するプロジェクトがありません。</CardContent>
        </Card>
      ) : view === 'card' ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((pr) => (
            <Card key={pr.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/projects/${pr.id}`} className="min-w-0 font-semibold text-primary hover:underline">
                    {pr.name}
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => void toggleFavorite(pr.id, pr.favorited)}
                  >
                    <Star className={`h-4 w-4 ${pr.favorited ? 'fill-amber-400 text-amber-500' : 'text-muted'}`} />
                  </Button>
                </div>
                <p className="mt-1 truncate text-[12px] text-muted">{pr.customerName}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <ProjectStatusBadge status={pr.projectStatus} />
                  {pr.caseStatusName ? <Badge variant="muted">{pr.caseStatusName}</Badge> : null}
                </div>
                <p className="mt-2 text-[11px] text-muted">責任者: {pr.ownerName || '—'}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10" />
                  <TableHead>コード</TableHead>
                  <TableHead>名称</TableHead>
                  <TableHead>顧客</TableHead>
                  <TableHead>状態</TableHead>
                  <TableHead>責任者</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((pr) => (
                  <TableRow key={pr.id}>
                    <TableCell>
                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => void toggleFavorite(pr.id, pr.favorited)}>
                        <Star className={`h-4 w-4 ${pr.favorited ? 'fill-amber-400 text-amber-500' : 'text-muted'}`} />
                      </Button>
                    </TableCell>
                    <TableCell className="font-mono text-[12px]">{pr.code ?? '—'}</TableCell>
                    <TableCell>
                      <Link to={`/projects/${pr.id}`} className="font-medium text-primary hover:underline">
                        {pr.name}
                      </Link>
                    </TableCell>
                    <TableCell>{pr.customerName}</TableCell>
                    <TableCell>
                      <ProjectStatusBadge status={pr.projectStatus} />
                    </TableCell>
                    <TableCell>{pr.ownerName}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {data && data.totalPages > 1 ? (
        <div className="mt-3 flex justify-end gap-2 text-[12px]">
          <Button type="button" variant="outline" size="sm" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
            前へ
          </Button>
          <span className="flex items-center text-muted">
            {page + 1} / {data.totalPages}
          </span>
          <Button type="button" variant="outline" size="sm" disabled={page >= data.totalPages - 1} onClick={() => setPage((p) => p + 1)}>
            次へ
          </Button>
        </div>
      ) : null}
    </div>
  )
}

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-[11px]">{label}</Label>
      {children}
    </div>
  )
}
