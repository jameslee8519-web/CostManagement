import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { apiGet } from '@/lib/api'
import { ProjectStatusBadge } from '@/lib/project-status-badge'
import type { PageResponse, ProjectListItem } from '@/types/domain'

export function CaseStatusPage() {
  const [data, setData] = useState<PageResponse<ProjectListItem> | null>(null)
  const [page, setPage] = useState(0)

  const load = useCallback(async () => {
    const p = new URLSearchParams({ page: String(page), size: '20', projectStatus: '進行中' })
    const res = await apiGet<PageResponse<ProjectListItem>>(`/api/projects?${p}`)
    setData(res)
  }, [page])

  useEffect(() => {
    void load()
  }, [load])

  const rows = data?.content ?? []

  return (
    <div>
      <PageHeader
        title="案件状況"
        description="進行中プロジェクトの案件フェーズを中心に一覧します。"
        crumbs={[{ label: '案件状況' }]}
        actions={
          <Button type="button" variant="secondary" size="sm" onClick={() => void load()}>
            再読込
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <p className="p-6 text-center text-[13px] text-muted">該当案件がありません。</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>コード</TableHead>
                  <TableHead>プロジェクト</TableHead>
                  <TableHead>顧客</TableHead>
                  <TableHead>案件状態</TableHead>
                  <TableHead>プロジェクト状態</TableHead>
                  <TableHead>責任者</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((pr) => (
                  <TableRow key={pr.id}>
                    <TableCell className="font-mono text-[12px]">{pr.code ?? '—'}</TableCell>
                    <TableCell>
                      <Link className="font-medium text-primary hover:underline" to={`/projects/${pr.id}`}>
                        {pr.name}
                      </Link>
                    </TableCell>
                    <TableCell>{pr.customerName}</TableCell>
                    <TableCell>
                      <Badge variant="primary">{pr.caseStatusName || '—'}</Badge>
                    </TableCell>
                    <TableCell>
                      <ProjectStatusBadge status={pr.projectStatus} />
                    </TableCell>
                    <TableCell>{pr.ownerName}</TableCell>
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
