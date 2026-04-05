import {
  Bell,
  Briefcase,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Database,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Star,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type NavItem = {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  end?: boolean
}

const mainNav: NavItem[] = [
  { to: '/', label: 'ダッシュボード', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'プロジェクト', icon: FolderKanban },
  { to: '/masters/customers', label: 'マスタ管理', icon: Database },
  { to: '/resource-utilization', label: '要員稼働状況', icon: Users },
  { to: '/case-status', label: '案件状況', icon: Briefcase },
  { to: '/plans', label: '計画', icon: CalendarClock },
  { to: '/actuals', label: '実績', icon: ClipboardList },
]

const bottomNav: NavItem[] = [
  { to: '/notices', label: 'お知らせ', icon: Bell },
  { to: '/favorites', label: '気に入り', icon: Star },
  { to: '/system', label: 'システム機能', icon: Settings },
]

function NavButton({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2 rounded-[var(--radius-sm)] border border-transparent px-2 py-1.5 text-[12px] font-medium transition-colors',
          collapsed ? 'justify-center px-1' : '',
          isActive
            ? 'border-sidebar-border bg-sidebar-active text-foreground'
            : 'text-muted hover:bg-sidebar-active/60 hover:text-foreground',
        )
      }
      title={collapsed ? item.label : undefined}
    >
      <Icon className="h-4 w-4 shrink-0 opacity-90" />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </NavLink>
  )
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const isMaster = location.pathname.startsWith('/masters')

  return (
    <div className="flex min-h-svh w-full bg-background">
      <aside
        className={cn(
          'flex shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200',
          collapsed ? 'w-[52px]' : 'w-[200px]',
        )}
      >
        <div className="flex h-11 items-center border-b border-sidebar-border px-2">
          {!collapsed ? (
            <span className="truncate pl-1 text-[12px] font-semibold tracking-wide text-foreground">社内業務管理</span>
          ) : (
            <span className="mx-auto text-[10px] font-bold text-muted">EMS</span>
          )}
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 p-1.5">
          {mainNav.map((item) => (
            <NavButton key={item.to} item={item} collapsed={collapsed} />
          ))}
          {isMaster && !collapsed && (
            <div className="mt-1 border-t border-sidebar-border pt-2 pl-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
              マスタ
            </div>
          )}
          {isMaster && !collapsed && (
            <div className="flex flex-col gap-0.5 pl-2">
              <NavLink
                to="/masters/customers"
                className={({ isActive }) =>
                  cn('rounded-[var(--radius-sm)] px-2 py-1 text-[11px]', isActive ? 'bg-sidebar-active' : 'hover:bg-sidebar-active/50')
                }
              >
                顧客
              </NavLink>
              <NavLink
                to="/masters/persons"
                className={({ isActive }) =>
                  cn('rounded-[var(--radius-sm)] px-2 py-1 text-[11px]', isActive ? 'bg-sidebar-active' : 'hover:bg-sidebar-active/50')
                }
              >
                要員
              </NavLink>
              <NavLink
                to="/masters/departments"
                className={({ isActive }) =>
                  cn('rounded-[var(--radius-sm)] px-2 py-1 text-[11px]', isActive ? 'bg-sidebar-active' : 'hover:bg-sidebar-active/50')
                }
              >
                部署
              </NavLink>
              <NavLink
                to="/masters/project-categories"
                className={({ isActive }) =>
                  cn('rounded-[var(--radius-sm)] px-2 py-1 text-[11px]', isActive ? 'bg-sidebar-active' : 'hover:bg-sidebar-active/50')
                }
              >
                プロジェクト分類
              </NavLink>
              <NavLink
                to="/masters/case-statuses"
                className={({ isActive }) =>
                  cn('rounded-[var(--radius-sm)] px-2 py-1 text-[11px]', isActive ? 'bg-sidebar-active' : 'hover:bg-sidebar-active/50')
                }
              >
                案件状態
              </NavLink>
            </div>
          )}
        </nav>
        <div className="border-t border-sidebar-border p-1.5">
          {bottomNav.map((item) => (
            <NavButton key={item.to} item={item} collapsed={collapsed} />
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn('mt-1 w-full text-muted', collapsed ? 'px-0' : '')}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            {!collapsed ? <span className="text-[11px]">折りたたみ</span> : null}
          </Button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-auto">
        <div className="mx-auto max-w-[1400px] px-5 py-4">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
