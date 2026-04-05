import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { AppShell } from '@/components/layout/AppShell'
import { ActualsPage } from '@/pages/ActualsPage'
import { CaseStatusPage } from '@/pages/CaseStatusPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { FavoritesPage } from '@/pages/FavoritesPage'
import { MasterCaseStatusesPage } from '@/pages/masters/MasterCaseStatusesPage'
import { MasterCustomersPage } from '@/pages/masters/MasterCustomersPage'
import { MasterDepartmentsPage } from '@/pages/masters/MasterDepartmentsPage'
import { MasterPersonsPage } from '@/pages/masters/MasterPersonsPage'
import { MasterProjectCategoriesPage } from '@/pages/masters/MasterProjectCategoriesPage'
import { NoticesPage } from '@/pages/NoticesPage'
import { PlansPage } from '@/pages/PlansPage'
import { ProjectDetailPage } from '@/pages/ProjectDetailPage'
import { ProjectsPage } from '@/pages/ProjectsPage'
import { ResourceUtilizationPage } from '@/pages/ResourceUtilizationPage'
import { SystemPage } from '@/pages/SystemPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="masters/customers" element={<MasterCustomersPage />} />
          <Route path="masters/persons" element={<MasterPersonsPage />} />
          <Route path="masters/departments" element={<MasterDepartmentsPage />} />
          <Route path="masters/project-categories" element={<MasterProjectCategoriesPage />} />
          <Route path="masters/case-statuses" element={<MasterCaseStatusesPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="actuals" element={<ActualsPage />} />
          <Route path="resource-utilization" element={<ResourceUtilizationPage />} />
          <Route path="case-status" element={<CaseStatusPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="system" element={<SystemPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
