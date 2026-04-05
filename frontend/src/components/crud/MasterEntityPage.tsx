import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import { PageHeader, type Crumb } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { apiGet, apiSend } from '@/lib/api'
import type { PageResponse } from '@/types/domain'

export type FieldDef =
  | { key: string; label: string; type: 'text' }
  | { key: string; label: string; type: 'select'; options: { value: string; label: string }[] }

type MasterEntityPageProps = {
  title: string
  description?: string
  crumbs: Crumb[]
  apiPath: string
  fields: FieldDef[]
  columns: { key: string; header: string; width?: string }[]
  emptyLabel: string
}

function rowValue(row: Record<string, unknown>, key: string): string {
  const v = row[key]
  if (v === null || v === undefined) return ''
  return String(v)
}

export function MasterEntityPage({
  title,
  description,
  crumbs,
  apiPath,
  fields,
  columns,
  emptyLabel,
}: MasterEntityPageProps) {
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const [size] = useState(10)
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<PageResponse<Record<string, unknown>> | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setErr(null)
    try {
      const qs = new URLSearchParams({ page: String(page), size: String(size), q })
      const res = await apiGet<PageResponse<Record<string, unknown>>>(`${apiPath}?${qs}`)
      setData(res)
    } catch (e) {
      setErr(e instanceof Error ? e.message : '読み込みに失敗しました')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [apiPath, page, size, q])

  useEffect(() => {
    void load()
  }, [load])

  function openCreate() {
    setEditingId(null)
    const init: Record<string, string> = {}
    for (const f of fields) init[f.key] = ''
    setForm(init)
    setDialogOpen(true)
  }

  function openEdit(row: Record<string, unknown>) {
    const id = row.id as number
    setEditingId(id)
    const next: Record<string, string> = {}
    for (const f of fields) {
      const v = row[f.key]
      next[f.key] = v === null || v === undefined ? '' : String(v)
    }
    setForm(next)
    setDialogOpen(true)
  }

  async function save() {
    setSaving(true)
    try {
      const body: Record<string, unknown> = {}
      for (const f of fields) {
        const raw = form[f.key]?.trim() ?? ''
        if (f.key.endsWith('Id') && raw !== '') {
          body[f.key] = Number(raw)
        } else {
          body[f.key] = raw === '' ? null : raw
        }
      }
      if (editingId == null) {
        await apiSend(apiPath, 'POST', body)
      } else {
        await apiSend(`${apiPath}/${editingId}`, 'PUT', body)
      }
      setDialogOpen(false)
      await load()
    } catch (e) {
      setErr(e instanceof Error ? e.message : '保存に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || typeof deleteTarget.id !== 'number') return
    setSaving(true)
    try {
      await apiSend(`${apiPath}/${deleteTarget.id}`, 'DELETE')
      setDeleteTarget(null)
      await load()
    } catch (e) {
      setErr(e instanceof Error ? e.message : '削除に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  const rows = data?.content ?? []
  const totalPages = data?.totalPages ?? 0

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        crumbs={crumbs}
        actions={
          <Button type="button" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            新規
          </Button>
        }
      />

      {err ? (
        <div className="mb-3 rounded-[var(--radius-sm)] border border-destructive/40 bg-red-50 px-3 py-2 text-[12px] text-destructive">
          {err}
        </div>
      ) : null}

      <Card>
        <CardContent className="p-3">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <Input
                className="pl-8"
                placeholder="検索…"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setPage(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void load()
                }}
              />
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={() => void load()}>
              再検索
            </Button>
          </div>

          {loading ? (
            <div className="space-y-2 py-6">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-[13px] text-muted">
              <p>{emptyLabel}</p>
              <Button type="button" variant="outline" size="sm" onClick={openCreate}>
                新規登録
              </Button>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    {columns.map((c) => (
                      <TableHead key={c.key} className={c.width}>
                        {c.header}
                      </TableHead>
                    ))}
                    <TableHead className="w-[100px] text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={String(row.id)}>
                      {columns.map((c) => (
                        <TableCell key={c.key} className="max-w-[240px] truncate">
                          {rowValue(row, c.key)}
                        </TableCell>
                      ))}
                      <TableCell className="text-right">
                        <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(row)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(row)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-3 flex items-center justify-between text-[12px] text-muted">
                <span>
                  {data ? `${data.totalElements} 件中 ${page * size + 1}–${Math.min((page + 1) * size, data.totalElements)} 件表示` : ''}
                </span>
                <div className="flex gap-1">
                  <Button type="button" variant="outline" size="sm" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
                    前へ
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    次へ
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId == null ? '新規登録' : '編集'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 px-4 py-2">
            {fields.map((f) => (
              <div key={f.key} className="space-y-1">
                <Label htmlFor={f.key}>{f.label}</Label>
                {f.type === 'text' ? (
                  <Input id={f.key} value={form[f.key] ?? ''} onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))} />
                ) : (
                  <Select
                    value={form[f.key] && form[f.key] !== '' ? form[f.key] : '__none__'}
                    onValueChange={(v) => setForm((s) => ({ ...s, [f.key]: v === '__none__' ? '' : v }))}
                  >
                    <SelectTrigger id={f.key}>
                      <SelectValue placeholder="選択" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">（未選択）</SelectItem>
                      {f.options.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>
              キャンセル
            </Button>
            <Button type="button" disabled={saving} onClick={() => void save()}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>削除の確認</DialogTitle>
          </DialogHeader>
          <p className="px-4 text-[13px] text-muted">この行を削除しますか？この操作は元に戻せません。</p>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setDeleteTarget(null)}>
              キャンセル
            </Button>
            <Button type="button" variant="destructive" disabled={saving} onClick={() => void confirmDelete()}>
              削除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
