import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'

import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { apiGet, apiSend } from '@/lib/api'
import { ActualStatusBadge, ProjectStatusBadge } from '@/lib/project-status-badge'
import type { ProjectDetail } from '@/types/domain'

export function ProjectDetailPage() {
  const { id } = useParams()
  const [detail, setDetail] = useState<ProjectDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let on = true
    setLoading(true)
    void apiGet<ProjectDetail>(`/api/projects/${id}`)
      .then((d) => {
        if (on) {
          setDetail(d)
          setErr(null)
        }
      })
      .catch((e: unknown) => {
        if (on) setErr(e instanceof Error ? e.message : '読み込み失敗')
      })
      .finally(() => {
        if (on) setLoading(false)
      })
    return () => {
      on = false
    }
  }, [id])

  const compareData = useMemo(() => {
    if (!detail) return []
    const planByMonth = new Map<string, number>()
    for (const p of detail.plans) {
      const h = p.plannedHours ?? 0
      planByMonth.set(p.month, (planByMonth.get(p.month) ?? 0) + h)
    }
    const actualByMonth = new Map<string, number>()
    for (const a of detail.actuals) {
      const m = a.date.slice(0, 7)
      actualByMonth.set(m, (actualByMonth.get(m) ?? 0) + (a.hours ?? 0))
    }
    const months = new Set([...planByMonth.keys(), ...actualByMonth.keys()])
    return [...months].sort().map((m) => ({
      month: m,
      計画: Math.round((planByMonth.get(m) ?? 0) * 10) / 10,
      実績: Math.round((actualByMonth.get(m) ?? 0) * 10) / 10,
    }))
  }, [detail])

  async function toggleFav() {
    if (!detail) return
    await apiSend(`/api/projects/${detail.id}/favorite`, 'POST', { favorited: !detail.favorited })
    setDetail({ ...detail, favorited: !detail.favorited })
  }

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (err || !detail) {
    return <div className="text-[13px] text-destructive">{err ?? '見つかりません'}</div>
  }

  return (
    <div>
      <PageHeader
        title={detail.name}
        description={detail.code ?? undefined}
        crumbs={[
          { label: 'プロジェクト', to: '/projects' },
          { label: detail.name },
        ]}
        actions={
          <Button type="button" variant="secondary" size="sm" onClick={() => void toggleFav()}>
            {detail.favorited ? '気に入り解除' : '気に入りに追加'}
          </Button>
        }
      />

      <Tabs defaultValue="base">
        <TabsList>
          <TabsTrigger value="base">基本情報</TabsTrigger>
          <TabsTrigger value="plan">計画</TabsTrigger>
          <TabsTrigger value="actual">実績</TabsTrigger>
        </TabsList>

        <TabsContent value="base">
          <Card>
            <CardHeader>
              <CardTitle>プロジェクト概要</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-[13px] sm:grid-cols-2">
              <Row label="顧客" value={detail.customerName} />
              <Row label="責任者" value={detail.ownerName} />
              <Row label="部署" value={detail.departmentName} />
              <Row label="分類" value={detail.categoryName} />
              <Row label="案件状態" value={detail.caseStatusName} />
              <Row label="プロジェクト状態" value={<ProjectStatusBadge status={detail.projectStatus} />} />
              <Row label="開始日" value={detail.startDate ?? '—'} />
              <Row label="終了日" value={detail.endDate ?? '—'} />
              <div className="sm:col-span-2">
                <span className="text-muted">備考</span>
                <p className="mt-0.5 whitespace-pre-wrap">{detail.notes || '—'}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plan">
          <Card>
            <CardHeader>
              <CardTitle>月次リソース計画</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {detail.plans.length === 0 ? (
                <p className="p-4 text-[13px] text-muted">計画行がありません。</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>月</TableHead>
                      <TableHead>要員</TableHead>
                      <TableHead>役割</TableHead>
                      <TableHead>計画工数</TableHead>
                      <TableHead>稼働率%</TableHead>
                      <TableHead>備考</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detail.plans.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>{p.month}</TableCell>
                        <TableCell>{p.personName}</TableCell>
                        <TableCell>{p.role ?? '—'}</TableCell>
                        <TableCell className="tabular-nums">{p.plannedHours ?? '—'}</TableCell>
                        <TableCell className="tabular-nums">{p.utilization ?? '—'}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{p.notes ?? '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="actual">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>計画 vs 実績（月次工数）</CardTitle>
              </CardHeader>
              <CardContent className="h-[280px]">
                {compareData.length === 0 ? (
                  <p className="text-[13px] text-muted">グラフ用データがありません。</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={compareData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2dfe8" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="計画" fill="#9b8fd4" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="実績" fill="#7c6bb8" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>実績明細</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {detail.actuals.length === 0 ? (
                  <p className="p-4 text-[13px] text-muted">実績行がありません。</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>日付</TableHead>
                        <TableHead>要員</TableHead>
                        <TableHead>工数</TableHead>
                        <TableHead>フェーズ</TableHead>
                        <TableHead>状態</TableHead>
                        <TableHead>備考</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {detail.actuals.map((a) => (
                        <TableRow key={a.id}>
                          <TableCell>{a.date}</TableCell>
                          <TableCell>{a.personName}</TableCell>
                          <TableCell className="tabular-nums">{a.hours}</TableCell>
                          <TableCell>{a.phase ?? '—'}</TableCell>
                          <TableCell>
                            <ActualStatusBadge status={a.status} />
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">{a.notes ?? '—'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-4">
        <Link to="/projects" className="text-[12px] text-primary hover:underline">
          ← 一覧へ戻る
        </Link>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <span className="text-muted">{label}</span>
      <div className="mt-0.5">{value}</div>
    </div>
  )
}
