export type PageResponse<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type ProjectListItem = {
  id: number
  code: string | null
  name: string
  customerId: number | null
  customerName: string
  ownerId: number | null
  ownerName: string
  departmentId: number | null
  departmentName: string
  projectStatus: string | null
  caseStatusId: number | null
  caseStatusName: string
  startDate: string | null
  endDate: string | null
  favorited: boolean
}

export type PlanRow = {
  id: number
  projectId: number
  month: string
  personId: number
  personName: string
  role: string | null
  plannedHours: number | null
  utilization: number | null
  notes: string | null
}

export type ActualRow = {
  id: number
  date: string
  personId: number
  personName: string
  projectId: number
  projectName: string
  hours: number
  phase: string | null
  status: string | null
  notes: string | null
}

export type ProjectDetail = {
  id: number
  code: string | null
  name: string
  customerId: number | null
  customerName: string
  ownerId: number | null
  ownerName: string
  departmentId: number | null
  departmentName: string
  categoryId: number | null
  categoryName: string
  caseStatusId: number | null
  caseStatusName: string
  startDate: string | null
  endDate: string | null
  projectStatus: string | null
  notes: string | null
  favorited: boolean
  plans: PlanRow[]
  actuals: ActualRow[]
}

export type DashboardSummary = {
  kpi: {
    projectTotal: number
    activeCaseCount: number
    avgUtilizationPercent: number
    overloadPersonCount: number
  }
  projectStatusPie: { name: string; value: number }[]
  monthlyActualBars: { name: string; value: number }[]
  utilizationTrend: { name: string; value: number }[]
  departmentLoadBars: { name: string; value: number }[]
}

export type Lookups = {
  departments: { id: number; name: string; code: string | null }[]
  customers: { id: number; name: string; code: string | null; contact: string | null }[]
  persons: { id: number; name: string; departmentId: number | null; email: string | null; roleTitle: string | null }[]
  projectCategories: { id: number; name: string }[]
  caseStatuses: { id: number; name: string; code: string | null; colorToken: string | null }[]
  projectStatuses: string[]
}

export type NoticeItem = {
  id: number
  title: string
  content: string
  type: string | null
  createdAt: string
  read: boolean
}

export type ResourceUtilization = {
  personMonthTable: {
    personId: number
    personName: string
    month: string
    utilizationPercent: number
    band: string
  }[]
  heatmap: { personId: number; personName: string; period: string; utilizationPercent: number }[]
  overload: { personId: number; personName: string; utilizationPercent: number | null; reason: string }[]
  underutilized: { personId: number; personName: string; utilizationPercent: number | null; reason: string }[]
  unassigned: { personId: number; personName: string; utilizationPercent: number | null; reason: string }[]
}
