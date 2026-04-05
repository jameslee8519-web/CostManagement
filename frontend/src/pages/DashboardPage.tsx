import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { apiGet } from '@/lib/api'
import type { DashboardSummary, Lookups } from '@/types/domain'

const PIE_COLORS = ['#7c6bb8', '#9b8fd4', '#b8a9e0', '#5c5478', '#a89bb8']

export function DashboardPage() {
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [departmentId, setDepartmentId] = useState<string>('')
  const [projectStatus, setProjectStatus] = useState<string>('')
  const [lookups, setLookups] = useState<Lookups | null>(null)
  const [dash, setDash] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [refresh, setRefresh] = useState(0)

  const qs = useMemo(() => {
    const p = new URLSearchParams()
    p.set('month', month)
    if (departmentId) p.set('departmentId', departmentId)
    if (projectStatus) p.set('projectStatus', projectStatus)
    return p.toString()
  }, [month, departmentId, projectStatus])

  useEffect(() => {
    void apiGet<Lookups>('/api/lookups').then(setLookups).catch(() => {})
  }, [])

  useEffect(() => {
    let on = true
    setLoading(true)
    void apiGet<DashboardSummary>(`/api/dashboard/summary?${qs}`)
      .then((d) => {
        if (on) {
          setDash(d)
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
  }, [qs, refresh])

  const pieData = dash?.projectStatusPie.map((x) => ({ name: x.name, value: x.value })) ?? []
  const barMonthly = dash?.monthlyActualBars.map((x) => ({ name: x.name, value: x.value })) ?? []
  const lineTrend = dash?.utilizationTrend.map((x) => ({ name: x.name, value: x.value })) ?? []
  const deptBars = dash?.departmentLoadBars.map((x) => ({ name: x.name, hours: x.value })) ?? []

  return (
    <div>
      <PageHeader
        title="ダッシュボード"
        description="プロジェクト・案件・稼働の概要を確認できます。"
        crumbs={[{ label: 'ダッシュボード' }]}
      />

      <Card className="mb-4">
        <CardContent className="flex flex-wrap items-end gap-3 p-3">
          <div className="space-y-1">
            <Label>対象月</Label>
            <Input type="month" className="w-[160px]" value={month} onChange={(e) => setMonth(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>部署</Label>
            <Select value={departmentId || '__all'} onValueChange={(v) => setDepartmentId(v === '__all' ? '' : v)}>
              <SelectTrigger className="w-[180px]">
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
            <Label>プロジェクト状態</Label>
            <Select value={projectStatus || '__all'} onValueChange={(v) => setProjectStatus(v === '__all' ? '' : v)}>
              <SelectTrigger className="w-[160px]">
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
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={() => setRefresh((r) => r + 1)}>
            再集計
          </Button>
        </CardContent>
      </Card>

      {err ? <div className="mb-3 text-[12px] text-destructive">{err}</div> : null}

      {loading || !dash ? (
        <div className="grid gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="mb-4 grid gap-3 md:grid-cols-4">
          <KpiCard label="プロジェクト総数" value={String(dash.kpi.projectTotal)} />
          <KpiCard label="進行中案件数" value={String(dash.kpi.activeCaseCount)} />
          <KpiCard label="平均稼働率（%）" value={String(dash.kpi.avgUtilizationPercent)} />
          <KpiCard label="超過要員数" value={String(dash.kpi.overloadPersonCount)} />
        </div>
      )}

      {!loading && dash ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="プロジェクト状態の内訳">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={88}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="月次実績工数">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2dfe8" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#7c6bb8" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="稼働率トレンド">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={lineTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2dfe8" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#7c6bb8" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="部署別計画工数（当月）">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart layout="vertical" data={deptBars} margin={{ left: 8, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2dfe8" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="hours" fill="#9b8fd4" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      ) : null}
    </div>
  )
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-[11px] font-medium text-muted">{label}</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      </CardContent>
    </Card>
  )
}

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">{children}</CardContent>
    </Card>
  )
}
