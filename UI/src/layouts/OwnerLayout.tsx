import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, BarChart3, BookOpen, Home, ChevronRight } from 'lucide-react'
import { cn } from '@/utils'

const ownerNav = [
  { label: 'Overview', icon: Home, path: '/owner' },
  { label: 'Properties', icon: Building2, path: '/owner/properties' },
  { label: 'Bookings', icon: BookOpen, path: '/owner/bookings' },
  { label: 'Analytics', icon: BarChart3, path: '/owner/analytics' },
]

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="w-60 flex flex-col border-r border-border bg-card">
        <div className="h-16 flex items-center gap-2.5 px-5 border-b border-border">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-emerald-500 to-brand-500 flex items-center justify-center">
            <Building2 className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold">Owner Portal</p>
            <p className="text-[10px] text-muted-foreground">Gharpayy</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {ownerNav.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link key={item.path} to={item.path}>
                <motion.div
                  whileHover={{ x: 2 }}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                    isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-accent',
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                  {isActive && <ChevronRight className="ml-auto h-3.5 w-3.5" />}
                </motion.div>
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t border-border">
          <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors rounded-xl hover:bg-accent">
            <ChevronRight className="h-3.5 w-3.5 rotate-180" />
            Back to CRM
          </Link>
        </div>
      </aside>

      <div className="flex-1 overflow-y-auto">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  )
}
