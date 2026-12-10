'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ClipboardList,
  MessageSquare,
  Package,
  SearchCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Leaf,
  Menu,
  X,
  Newspaper,
  Briefcase,
  Mail,
  FolderKanban,
  Users,
  Megaphone,
  Building2
} from 'lucide-react'
import { getRolePermissions, type Role } from '@/lib/role-permissions'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  // Optional: key into the `badges` prop (e.g. pending quotation count)
  badgeKey?: string
  permissionKey?: keyof ReturnType<typeof getRolePermissions>
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const ALL_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard, permissionKey: 'dashboard' },
      { label: 'Users', href: '/admin/users', icon: Users, permissionKey: 'users' }
    ]
  },
  {
    label: 'Inbox',
    items: [
      { label: 'Quotations', href: '/admin/quotations', icon: ClipboardList, badgeKey: 'quotations', permissionKey: 'quotations' },
      { label: 'Contact', href: '/admin/contact-submissions', icon: MessageSquare, badgeKey: 'contact', permissionKey: 'contact' }
    ]
  },
  {
    label: 'Website',
    items: [
      { label: 'Products', href: '/admin/products', icon: Package, permissionKey: 'products' },
      { label: 'Blogs', href: '/admin/blogs', icon: Newspaper, permissionKey: 'blogs' },
      { label: 'Jobs', href: '/admin/jobs', icon: Briefcase, permissionKey: 'jobs' },
      { label: 'Email Config', href: '/admin/jobs/email-config', icon: Mail, permissionKey: 'emailConfig' },
      { label: 'Projects', href: '/admin/projects', icon: FolderKanban, permissionKey: 'projects' },
      { label: 'Clients', href: '/admin/clients', icon: Building2, permissionKey: 'clients' },
      { label: 'Announcements', href: '/admin/announcements', icon: Megaphone, permissionKey: 'announcements' },
      { label: 'SEO', href: '/admin/seo', icon: SearchCheck, permissionKey: 'seo' }
    ]
  }
]

function filterNavByRole(role: Role): NavGroup[] {
  const permissions = getRolePermissions(role)
  return ALL_NAV_GROUPS
    .map(group => ({
      ...group,
      items: group.items.filter(item =>
        !item.permissionKey || permissions[item.permissionKey]
      )
    }))
    .filter(group => group.items.length > 0)
}

const STORAGE_KEY = 'admin-sidebar-collapsed'

interface Props {
  /** Optional counts shown as small badges, e.g. { quotations: 3 } */
  badges?: Record<string, number>
  role?: Role
}

function isActive(pathname: string, href: string) {
  if (href === '/admin/dashboard') return pathname === '/admin' || pathname === '/admin/dashboard'
  if (href === '/admin/quotations') return pathname.startsWith('/admin/quotations')
  return pathname.startsWith(href)
}

function SidebarBody({
  collapsed,
  badges,
  onNavigate,
  onToggle,
  role = 'customer'
}: {
  collapsed: boolean
  badges?: Record<string, number>
  onNavigate?: () => void
  onToggle?: () => void
  role?: Role
}) {
  const pathname = usePathname()
  const navGroups = filterNavByRole(role)

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className={`h-14 shrink-0 flex items-center border-b border-zinc-200 ${collapsed ? 'justify-center' : 'px-4'}`}>
        <Link href="/admin/dashboard" onClick={onNavigate} className="flex items-center gap-2.5 min-w-0" aria-label="Ecoshift admin home">
          <span className="h-8 w-8 shrink-0 rounded-lg bg-brand-600 flex items-center justify-center">
            <Leaf className="h-4 w-4 text-white" strokeWidth={2} />
          </span>
          {!collapsed && (
            <span className="min-w-0 leading-tight">
              <span className="block text-sm font-bold text-zinc-900 truncate">Ecoshift</span>
              <span className="block text-xs text-zinc-500">Admin</span>
            </span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4" aria-label="Admin">
        <div className="space-y-6">
          {navGroups.map(group => (
            <div key={group.label}>
              {collapsed ? (
                <div className="mx-2 mb-2 border-t border-zinc-200 first:hidden" />
              ) : (
                <div className="px-3 mb-1.5 text-xs font-medium text-zinc-400">{group.label}</div>
              )}
              <ul className="space-y-1">
                {group.items.map(item => {
                  const Icon = item.icon
                  const active = isActive(pathname, item.href)
                  const count = item.badgeKey ? badges?.[item.badgeKey] ?? 0 : 0
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        aria-current={active ? 'page' : undefined}
                        className={`group relative flex items-center rounded-lg py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 ${
                          collapsed ? 'justify-center px-0' : 'gap-3 px-3'
                        } ${
                          active
                            ? 'bg-brand-50 text-brand-700'
                            : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                        }`}
                      >
                        {active && <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-brand-600" />}
                        <span className="relative">
                          <Icon
                            className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-brand-600' : 'text-zinc-400 group-hover:text-zinc-600'}`}
                            strokeWidth={active ? 2.25 : 1.75}
                          />
                          {collapsed && count > 0 && (
                            <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
                          )}
                        </span>
                        {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                        {!collapsed && count > 0 && (
                          <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-700 tabular-nums">
                            {count}
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {/* Footer: collapse control (desktop only) */}
      {onToggle && (
        <div className="shrink-0 border-t border-zinc-200 p-3">
          <button
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : undefined}
            className={`flex w-full items-center rounded-lg py-2 text-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 transition-colors ${
              collapsed ? 'justify-center' : 'gap-3 px-3'
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-[18px] w-[18px]" strokeWidth={1.75} />
            ) : (
              <>
                <PanelLeftClose className="h-[18px] w-[18px]" strokeWidth={1.75} />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}

export function AdminSidebarClient({ badges, role = 'customer' }: Props) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Restore the saved state after mount (avoids a hydration mismatch)
  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === '1') setCollapsed(true)
    } catch {}
  }, [])

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  function toggle() {
    setCollapsed(c => {
      const next = !c
      try { localStorage.setItem(STORAGE_KEY, next ? '1' : '0') } catch {}
      return next
    })
  }

  return (
    <>
      {/* Desktop */}
      <aside
        className={`hidden md:block shrink-0 bg-white border-r border-zinc-200 transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <SidebarBody collapsed={collapsed} badges={badges} onToggle={toggle} role={role} />
      </aside>

      {/* Mobile: menu button + drawer */}
      <button
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
        className="md:hidden fixed top-2.5 left-3 z-30 h-9 w-9 rounded-lg border border-zinc-200 bg-white flex items-center justify-center text-zinc-600 shadow-sm"
      >
        <Menu className="h-5 w-5" strokeWidth={1.75} />
      </button>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-zinc-900/40" onClick={() => setMobileOpen(false)} aria-hidden />
          <aside className="relative h-full w-64 max-w-[80%] bg-white shadow-xl">
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute right-2 top-2.5 h-9 w-9 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <SidebarBody collapsed={false} badges={badges} onNavigate={() => setMobileOpen(false)} role={role} />
          </aside>
        </div>
      )}
    </>
  )
}