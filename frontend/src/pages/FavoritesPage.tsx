import { LayoutGrid, Star, Table2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { apiGet, apiSend } from '@/lib/api'
import { ProjectStatusBadge } from '@/lib/project-status-badge'
import type { ProjectListItem } from '@/types/domain'

export function FavoritesPage() {
  const [view, setView] = useState<'card' | 'table'>('card')
  const [rows, setRows] = useState<ProjectListItem[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const r = await apiGet<ProjectListItem[]>('/api/favorites')
      setRows(r)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function unfav(id: number) {
    await apiSend(`/api/projects/${id}/favorite`, 'POST', { favorited: false })
    await load()
  }

  return (
    <div>
      <PageHeader
        title="気に入り"
        description="お気に入りに登録したプロジェクトです。"
        crumbs={[{ label: '気に入り' }]}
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

      {loading ? (
        <p className="text-[13px] text-muted">読み込み中…</p>
      ) : rows.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-[13px] text-muted">気に入りはまだありません。</CardContent>
        </Card>
      ) : view === 'card' ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((pr) => (
            <Card key={pr.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/projects/${pr.id}`} className="font-semibold text-primary hover:underline">
                    {pr.name}
                  </Link>
                  <Button type="button" variant="ghost" size="sm" className="h-7 shrink-0 text-destructive" onClick={() => void unfav(pr.id)}>
                    解除
                  </Button>
                </div>
                <p className="mt-1 text-[12px] text-muted">{pr.customerName}</p>
                <div className="mt-2">
                  <ProjectStatusBadge status={pr.projectStatus} />
                </div>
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
                  <TableHead>名称</TableHead>
                  <TableHead>顧客</TableHead>
                  <TableHead>状態</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((pr) => (
                  <TableRow key={pr.id}>
                    <TableCell>
                      <Link to={`/projects/${pr.id}`} className="font-medium text-primary hover:underline">
                        {pr.name}
                      </Link>
                    </TableCell>
                    <TableCell>{pr.customerName}</TableCell>
                    <TableCell>
                      <ProjectStatusBadge status={pr.projectStatus} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button type="button" variant="ghost" size="sm" onClick={() => void unfav(pr.id)}>
                        <Star className="mr-1 h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        解除
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
