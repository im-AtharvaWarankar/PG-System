import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, GitBranch, Calendar, BookOpen, MessageSquare,
  BarChart3, Building2, Map, Zap, Target, Settings, Bell, Search, Sun,
  Moon, ChevronLeft, ChevronRight, LogOut, User, Home, X, Menu,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { useNotificationStore } from '@/store/notificationStore'
import { UserAvatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils'

interface NavItem {
  label: string
  icon: React.ComponentType<{ className?: string }>
  path: string
  badge?: number
  section?: string
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', section: 'overview' },
  { label: 'Leads', icon: Users, path: '/leads', section: 'crm' },
  { label: 'Pipeline', icon: GitBranch, path: '/pipeline', section: 'crm' },
  { label: 'Visits', icon: Calendar, path: '/visits', section: 'crm' },
  { label: 'Bookings', icon: BookOpen, path: '/bookings', section: 'crm' },
  { label: 'Conversations', icon: MessageSquare, path: '/conversations', section: 'crm' },
  { label: 'Analytics', icon: BarChart3, path: '/analytics', section: 'intelligence' },
  { label: 'Inventory', icon: Building2, path: '/inventory', section: 'intelligence' },
  { label: 'Zones', icon: Map, path: '/zones', section: 'intelligence' },
  { label: 'Matching', icon: Zap, path: '/matching', section: 'tools' },
  { label: 'Effort', icon: Target, path: '/effort', section: 'tools' },
]

const sectionTitles: Record<string, string> = {
  overview: 'Overview',
  crm: 'CRM',
  intelligence: 'Intelligence',
  tools: 'Tools',
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { sidebarOpen, sidebarCollapsed, toggleSidebar, toggleSidebarCollapsed, theme, setTheme } = useUIStore()
  const { unreadCount } = useNotificationStore()

  const groupedNavItems = navItems.reduce(
    (acc, item) => {
      const section = item.section || 'other'
      if (!acc[section]) acc[section] = []
      acc[section].push(item)
      return acc
    },
    {} as Record<string, NavItem[]>,
  )

  const handleLogout = () => {
    logout()
    navigate('/auth')
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={toggleSidebar}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: sidebarCollapsed ? 72 : 260,
          x: sidebarOpen ? 0 : -300,
        }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className={cn(
          'fixed lg:relative z-50 lg:z-auto flex flex-col h-full bg-card border-r border-border overflow-hidden',
          !sidebarOpen && 'lg:flex',
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-border flex-shrink-0">
          <AnimatePresence mode="wait">
            {!sidebarCollapsed ? (
              <motion.div
                key="full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2.5"
              >
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center flex-shrink-0">
                  <Home className="h-4 w-4 text-white" />
                </div>
                <div>
                  <span className="text-base font-bold text-foreground">Gharpayy</span>
                  <div className="text-[10px] text-muted-foreground font-medium -mt-0.5">CRM Platform</div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="icon"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-8 w-8 rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center mx-auto"
              >
                <Home className="h-4 w-4 text-white" />
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            variant="ghost"
            size="icon-sm"
            className="hidden lg:flex ml-auto"
            onClick={toggleSidebarCollapsed}
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon-sm" className="lg:hidden" onClick={toggleSidebar}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          {Object.entries(groupedNavItems).map(([section, items]) => (
            <div key={section} className="mb-4">
              {!sidebarCollapsed && (
                <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                  {sectionTitles[section] || section}
                </p>
              )}
              <div className="space-y-0.5">
                {items.map((item) => {
                  const isActive = location.pathname === item.path
                  return (
                    <Link key={item.path} to={item.path} onClick={() => { if (window.innerWidth < 1024) toggleSidebar() }}>
                      <motion.div
                        className={cn(
                          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
                          isActive
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted-foreground hover:text-foreground hover:bg-accent',
                          sidebarCollapsed && 'justify-center px-2',
                        )}
                        whileHover={{ x: sidebarCollapsed ? 0 : 2 }}
                        transition={{ duration: 0.1 }}
                      >
                        <item.icon className={cn('h-4 w-4 flex-shrink-0', isActive && 'text-primary')} />
                        {!sidebarCollapsed && (
                          <span className="flex-1 truncate">{item.label}</span>
                        )}
                        {!sidebarCollapsed && item.badge && (
                          <span className="ml-auto text-[10px] font-bold bg-rose-500 text-white rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                            {item.badge}
                          </span>
                        )}
                        {isActive && (
                          <motion.div
                            layoutId="activeIndicator"
                            className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                          />
                        )}
                      </motion.div>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-border p-3 space-y-1">
          <Link to="/settings">
            <div className={cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-all', sidebarCollapsed && 'justify-center px-2')}>
              <Settings className="h-4 w-4 flex-shrink-0" />
              {!sidebarCollapsed && <span>Settings</span>}
            </div>
          </Link>
          {!sidebarCollapsed && user && (
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent cursor-pointer group" onClick={handleLogout}>
              <UserAvatar name={user.name} src={user.avatar} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
              </div>
              <LogOut className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )}
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 flex items-center gap-4 px-6 border-b border-border bg-background/80 backdrop-blur-sm flex-shrink-0 z-30">
          <Button variant="ghost" size="icon-sm" className="lg:hidden" onClick={toggleSidebar}>
            <Menu className="h-5 w-5" />
          </Button>

          {/* Search */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-input bg-muted/40 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:bg-background transition-all"
                placeholder="Search leads, properties..."
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground bg-muted rounded px-1.5 py-0.5 border border-border">
                ⌘K
              </kbd>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {/* Theme toggle */}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            {/* Notifications */}
            <Button variant="ghost" size="icon-sm" className="relative">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>

            {/* User */}
            {user && (
              <div className="flex items-center gap-2.5 ml-1">
                <UserAvatar name={user.name} src={user.avatar} size="sm" />
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold leading-none">{user.name.split(' ')[0]}</p>
                  <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-muted/20">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
