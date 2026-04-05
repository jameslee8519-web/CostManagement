import { FileUp, Send } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { apiGet, apiSend } from '@/lib/api'
import type { Lookups, PageResponse, PlanRow, ProjectListItem } from '@/types/domain'

export function PlansPage() {
  const [lookups, setLookups] = useState<Lookups | null>(null)
  const [projectId, setProjectId] = useState('')
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [departmentId, setDepartmentId] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState<PageResponse<PlanRow> | null>(null)
  const [projects, setProjects] = useState<{ id: number; name: string }[]>([])

  const [editOpen, setEditOpen] = useState(false)
  const [editing, setEditing] = useState<PlanRow | null>(null)
  const [form, setForm] = useState({
    projectId: '',
    month: '',
    personId: '',
    role: '',
    plannedHours: '',
    utilization: '',
    notes: '',
  })

  const [previewOpen, setPreviewOpen] = useState(false)
  const [importMsg, setImportMsg] = useState<string | null>(null)

  const load = useCallback(async () => {
    const p = new URLSearchParams({ page: String(page), size: '20' })
    if (projectId) p.set('projectId', projectId)
    if (month) p.set('month', month)
    if (departmentId) p.set('departmentId', departmentId)
    const res = await apiGet<PageResponse<PlanRow>>(`/api/plans?${p}`)
    setData(res)
  }, [page, projectId, month, departmentId])

  useEffect(() => {
    void apiGet<Lookups>('/api/lookups').then(setLookups)
    void apiGet<PageResponse<ProjectListItem>>('/api/projects?page=0&size=200').then((r) =>
      setProjects(r.content.map((p) => ({ id: p.id, name: p.name }))),
    )
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function openCreate() {
    setEditing(null)
    setForm({
      projectId: projectId || '',
      month,
      personId: '',
      role: '',
      plannedHours: '',
      utilization: '',
      notes: '',
    })
    setEditOpen(true)
  }

  function openEdit(row: PlanRow) {
    setEditing(row)
    setForm({
      projectId: String(row.projectId),
      month: row.month,
      personId: String(row.personId),
      role: row.role ?? '',
      plannedHours: row.plannedHours != null ? String(row.plannedHours) : '',
      utilization: row.utilization != null ? String(row.utilization) : '',
      notes: row.notes ?? '',
    })
    setEditOpen(true)
  }

  async function savePlan() {
    const body = {
      projectId: Number(form.projectId),
      month: form.month,
      personId: Number(form.personId),
      role: form.role || null,
      plannedHours: form.plannedHours === '' ? null : Number(form.plannedHours),
      utilization: form.utilization === '' ? null : Number(form.utilization),
      notes: form.notes || null,
    }
    if (editing) {
      await apiSend(`/api/plans/${editing.id}`, 'PUT', body)
    } else {
      await apiSend('/api/plans', 'POST', body)
    }
    setEditOpen(false)
    await load()
  }

  async function remove(id: number) {
    if (!confirm('削除しますか？')) return
    await apiSend(`/api/plans/${id}`, 'DELETE')
    await load()
  }

  function fakeImport() {
    setImportMsg('インポート処理はデモのため実行されません（フロントのみの仮機能）。')
    setTimeout(() => setImportMsg(null), 4000)
  }

  const rows = data?.content ?? []

  return (
    <div>
      <PageHeader
        title="計画（リソース配分）"
        description="月次のプロジェクト別リソース計画を管理します。"
        crumbs={[{ label: '計画' }]}
        actions={
          <>
            <Button type="button" variant="secondary" size="sm" onClick={fakeImport}>
              <FileUp className="h-3.5 w-3.5" />
              インポート
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setPreviewOpen(true)}>
              プレビュー
            </Button>
            <Button type="button" size="sm" onClick={openCreate}>
              新規計画
            </Button>
          </>
        }
      />

      {importMsg ? <div className="mb-2 text-[12px] text-muted">{importMsg}</div> : null}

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
            <Label>月</Label>
            <Input type="month" value={month} onChange={(e) => { setMonth(e.target.value); setPage(0) }} />
          </div>
          <div className="space-y-1">
            <Label>部署</Label>
            <Select value={departmentId || '__all'} onValueChange={(v) => { setDepartmentId(v === '__all' ? '' : v); setPage(0) }}>
              <SelectTrigger>
                <SelectValue placeholder="すべて" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">すべて</SelectItem>
                {(lookups?.departments ?? []).map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name}
                  </SelectItem>
                ))}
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
            <p className="p-6 text-center text-[13px] text-muted">計画データがありません。</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>月</TableHead>
                  <TableHead>要員</TableHead>
                  <TableHead>役割</TableHead>
                  <TableHead>計画工数</TableHead>
                  <TableHead>稼働率</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.month}</TableCell>
                    <TableCell>{r.personName}</TableCell>
                    <TableCell>{r.role ?? '—'}</TableCell>
                    <TableCell>{r.plannedHours ?? '—'}</TableCell>
                    <TableCell>{r.utilization != null ? `${r.utilization}%` : '—'}</TableCell>
                    <TableCell className="text-right">
                      <Button type="button" variant="ghost" size="sm" onClick={() => openEdit(r)}>
                        編集
                      </Button>
                      <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => void remove(r.id)}>
                        削除
                      </Button>
                    </TableCell>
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

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? '計画の編集' : '計画の新規'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-2 px-4 py-2">
            <div className="space-y-1">
              <Label>プロジェクト</Label>
              <Select value={form.projectId} onValueChange={(v) => setForm((s) => ({ ...s, projectId: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>月</Label>
              <Input type="month" value={form.month} onChange={(e) => setForm((s) => ({ ...s, month: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>要員</Label>
              <Select value={form.personId} onValueChange={(v) => setForm((s) => ({ ...s, personId: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(lookups?.persons ?? []).map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>役割</Label>
              <Input value={form.role} onChange={(e) => setForm((s) => ({ ...s, role: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>計画工数</Label>
              <Input value={form.plannedHours} onChange={(e) => setForm((s) => ({ ...s, plannedHours: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>稼働率%</Label>
              <Input value={form.utilization} onChange={(e) => setForm((s) => ({ ...s, utilization: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>備考</Label>
              <Input value={form.notes} onChange={(e) => setForm((s) => ({ ...s, notes: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>
              閉じる
            </Button>
            <Button type="button" onClick={() => void savePlan()}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>提出プレビュー</DialogTitle>
          </DialogHeader>
          <p className="px-4 text-[13px] text-muted">以下の内容で計画を確定登録する前に確認してください（デモ）。</p>
          <div className="max-h-48 overflow-auto border border-card-border px-4 text-[12px]">
            <ul className="list-disc py-2 pl-4">
              {rows.slice(0, 8).map((r) => (
                <li key={r.id}>
                  {r.month} / {r.personName} / 工数 {r.plannedHours ?? '—'}
                </li>
              ))}
            </ul>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setPreviewOpen(false)}>
              戻る
            </Button>
            <Button
              type="button"
              onClick={() => {
                setPreviewOpen(false)
                alert('デモ：提出処理は実行されません。')
              }}
            >
              <Send className="h-3.5 w-3.5" />
              確認して提出
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
