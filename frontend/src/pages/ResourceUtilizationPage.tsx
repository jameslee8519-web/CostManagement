import { useEffect, useMemo, useState } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { apiGet } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { Lookups, ResourceUtilization } from '@/types/domain'

export function ResourceUtilizationPage() {
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [departmentId, setDepartmentId] = useState('')
  const [personId, setPersonId] = useState('')
  const [lookups, setLookups] = useState<Lookups | null>(null)
  const [data, setData] = useState<ResourceUtilization | null>(null)
  const [loading, setLoading] = useState(true)

  const qs = useMemo(() => {
    const p = new URLSearchParams()
    p.set('month', month)
    if (departmentId) p.set('departmentId', departmentId)
    if (personId) p.set('personId', personId)
    return p.toString()
  }, [month, departmentId, personId])

  useEffect(() => {
    void apiGet<Lookups>('/api/lookups').then(setLookups)
  }, [])

  useEffect(() => {
    let on = true
    setLoading(true)
    void apiGet<ResourceUtilization>(`/api/resource-utilization?${qs}`)
      .then((d) => {
        if (on) setData(d)
      })
      .finally(() => {
        if (on) setLoading(false)
      })
    return () => {
      on = false
    }
  }, [qs])

  const heatPeriods = useMemo(() => {
    if (!data) return []
    const s = new Set(data.heatmap.map((h) => h.period))
    return [...s].sort()
  }, [data])

  const heatByPerson = useMemo(() => {
    if (!data) return new Map<number, Map<string, number>>()
    const m = new Map<number, Map<string, number>>()
    for (const h of data.heatmap) {
      if (!m.has(h.personId)) m.set(h.personId, new Map())
      m.get(h.personId)!.set(h.period, h.utilizationPercent)
    }
    return m
  }, [data])

  const personOrder = useMemo(() => {
    if (!data) return []
    const names = new Map<number, string>()
    for (const r of data.personMonthTable) names.set(r.personId, r.personName)
    for (const h of data.heatmap) {
      if (!names.has(h.personId)) names.set(h.personId, h.personName)
    }
    return [...names.entries()].sort((a, b) => a[1].localeCompare(b[1])).map(([id]) => id)
  }, [data])

  function heatColor(u: number) {
    if (u > 100) return 'bg-red-200 text-red-900'
    if (u >= 80) return 'bg-violet-200 text-violet-900'
    if (u >= 40) return 'bg-emerald-100 text-emerald-900'
    if (u > 0) return 'bg-amber-100 text-amber-900'
    return 'bg-muted/20 text-muted'
  }

  return (
    <div>
      <PageHeader
        title="要員稼働状況"
        description="月次の稼働率・負荷状況を多角的に確認します。"
        crumbs={[{ label: '要員稼働状況' }]}
      />

      <Card className="mb-4">
        <CardContent className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <Label>月</Label>
            <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>部署</Label>
            <Select value={departmentId || '__all'} onValueChange={(v) => setDepartmentId(v === '__all' ? '' : v)}>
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
          <div className="space-y-1">
            <Label>要員</Label>
            <Select value={personId || '__all'} onValueChange={(v) => setPersonId(v === '__all' ? '' : v)}>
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
        </CardContent>
      </Card>

      {loading || !data ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <Tabs defaultValue="table">
          <TabsList>
            <TabsTrigger value="table">稼働率表</TabsTrigger>
            <TabsTrigger value="heat">ヒートマップ</TabsTrigger>
            <TabsTrigger value="lists">負荷リスト</TabsTrigger>
          </TabsList>

          <TabsContent value="table">
            <Card>
              <CardHeader>
                <CardTitle>要員別・月次稼働率</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>要員</TableHead>
                      <TableHead>月</TableHead>
                      <TableHead>稼働率%</TableHead>
                      <TableHead>区分</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.personMonthTable.map((r) => (
                      <TableRow
                        key={`${r.personId}-${r.month}`}
                        className={cn(r.band === 'overload' && 'bg-red-50', r.band === 'low' && 'bg-amber-50/60')}
                      >
                        <TableCell>{r.personName}</TableCell>
                        <TableCell>{r.month}</TableCell>
                        <TableCell className="tabular-nums font-medium">{r.utilizationPercent}</TableCell>
                        <TableCell className="text-[12px] text-muted">
                          {r.band === 'overload' ? '超過' : r.band === 'low' ? '低負荷' : r.band === 'none' ? '未割当' : '通常'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="heat">
            <Card>
              <CardHeader>
                <CardTitle>期間×要員（計画ベース）</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="border-collapse text-[11px]">
                  <thead>
                    <tr>
                      <th className="sticky left-0 z-10 border border-card-border bg-accent px-2 py-1 text-left">要員</th>
                      {heatPeriods.map((per) => (
                        <th key={per} className="min-w-[72px] border border-card-border bg-accent px-1 py-1 font-medium">
                          {per}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {personOrder.map((pid) => {
                      const name = data.personMonthTable.find((x) => x.personId === pid)?.personName ?? String(pid)
                      const row = heatByPerson.get(pid)
                      return (
                        <tr key={pid}>
                          <td className="sticky left-0 z-10 border border-card-border bg-card px-2 py-1 font-medium">{name}</td>
                          {heatPeriods.map((per) => {
                            const u = row?.get(per) ?? 0
                            return (
                              <td key={per} className={cn('border border-card-border px-1 py-1 text-center tabular-nums', heatColor(u))}>
                                {u}
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="lists" className="space-y-4">
            <ListCard title="超過（稼働率 &gt; 100%）" rows={data.overload} empty="該当者はいません。" />
            <ListCard title="低負荷（稼働率 &lt; 40%）" rows={data.underutilized} empty="該当者はいません。" />
            <ListCard title="未割当（当月計画なし）" rows={data.unassigned} empty="該当者はいません。" />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

function ListCard({
  title,
  rows,
  empty,
}: {
  title: string
  rows: { personId: number; personName: string; utilizationPercent: number | null; reason: string }[]
  empty: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {rows.length === 0 ? (
          <p className="p-4 text-[13px] text-muted">{empty}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>要員</TableHead>
                <TableHead>稼働率%</TableHead>
                <TableHead>メモ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.personId}>
                  <TableCell>{r.personName}</TableCell>
                  <TableCell className="tabular-nums">{r.utilizationPercent ?? '—'}</TableCell>
                  <TableCell className="text-[12px] text-muted">{r.reason}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
