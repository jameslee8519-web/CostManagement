import { useCallback, useEffect, useState } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { apiGet, apiSend } from '@/lib/api'
import type { NoticeItem, PageResponse } from '@/types/domain'

export function NoticesPage() {
  const [type, setType] = useState('')
  const [readFilter, setReadFilter] = useState<string>('__all')
  const [page, setPage] = useState(0)
  const [data, setData] = useState<PageResponse<NoticeItem> | null>(null)

  const load = useCallback(async () => {
    const p = new URLSearchParams({ page: String(page), size: '15' })
    if (type) p.set('type', type)
    if (readFilter === 'read') p.set('read', 'true')
    if (readFilter === 'unread') p.set('read', 'false')
    const res = await apiGet<PageResponse<NoticeItem>>(`/api/notices?${p}`)
    setData(res)
  }, [page, type, readFilter])

  useEffect(() => {
    void load()
  }, [load])

  async function markRead(id: number) {
    await apiSend(`/api/notices/${id}/read`, 'PATCH')
    await load()
  }

  const rows = data?.content ?? []

  return (
    <div>
      <PageHeader title="お知らせ" description="システムからの通知を確認します。" crumbs={[{ label: 'お知らせ' }]} />

      <Card className="mb-4">
        <CardContent className="flex flex-wrap items-end gap-3 p-3">
          <div className="space-y-1">
            <Label>種別</Label>
            <Select value={type || '__all'} onValueChange={(v) => { setType(v === '__all' ? '' : v); setPage(0) }}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="すべて" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">すべて</SelectItem>
                <SelectItem value="運用">運用</SelectItem>
                <SelectItem value="システム">システム</SelectItem>
                <SelectItem value="リリース">リリース</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>既読</Label>
            <Select value={readFilter} onValueChange={(v) => { setReadFilter(v); setPage(0) }}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">すべて</SelectItem>
                <SelectItem value="unread">未読のみ</SelectItem>
                <SelectItem value="read">既読のみ</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        {rows.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-[13px] text-muted">お知らせはありません。</CardContent>
          </Card>
        ) : (
          rows.map((n) => (
            <Card key={n.id} className={!n.read ? 'border-primary/30 bg-primary/5' : ''}>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[14px] font-semibold">{n.title}</h2>
                      {!n.read ? <Badge variant="primary">未読</Badge> : <Badge variant="muted">既読</Badge>}
                      {n.type ? <Badge variant="default">{n.type}</Badge> : null}
                    </div>
                    <p className="mt-1 text-[11px] text-muted">{new Date(n.createdAt).toLocaleString('ja-JP')}</p>
                  </div>
                  {!n.read ? (
                    <Button type="button" size="sm" variant="secondary" onClick={() => void markRead(n.id)}>
                      既読にする
                    </Button>
                  ) : null}
                </div>
                <p className="mt-3 whitespace-pre-wrap text-[13px] leading-relaxed">{n.content}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {data && data.totalPages > 1 ? (
        <div className="mt-4 flex justify-end gap-2">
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
