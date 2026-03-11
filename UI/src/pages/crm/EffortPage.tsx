import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, Phone, MessageSquare, Calendar, Star, TrendingUp, Activity, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { UserAvatar } from '@/components/ui/avatar'
import { formatRelativeTime } from '@/utils'
import { useAuthStore } from '@/store/authStore'

const MOCK_EFFORT_ENTRIES = [
  { id: '1', type: 'call', leadName: 'Rahul Verma', note: 'Discussed availability and pricing', duration: 12, timestamp: new Date(Date.now() - 3600000).toISOString(), outcome: 'positive' },
  { id: '2', type: 'visit', leadName: 'Priya Shah', note: 'Property walkthrough completed', duration: 45, timestamp: new Date(Date.now() - 7200000).toISOString(), outcome: 'scheduled' },
  { id: '3', type: 'message', leadName: 'Arjun Mehta', note: 'Sent property brochure over WhatsApp', duration: 5, timestamp: new Date(Date.now() - 86400000).toISOString(), outcome: 'pending' },
  { id: '4', type: 'follow_up', leadName: 'Sneha Nair', note: 'Third follow-up, still considering', duration: 8, timestamp: new Date(Date.now() - 172800000).toISOString(), outcome: 'neutral' },
  { id: '5', type: 'call', leadName: 'Vikram Das', note: 'Confirmed check-in date', duration: 15, timestamp: new Date(Date.now() - 259200000).toISOString(), outcome: 'positive' },
]

const MOCK_AGENTS = [
  { id: '1', name: 'Ankit Raj', leads: 18, calls: 42, visits: 9, conversions: 5, score: 88 },
  { id: '2', name: 'Meera Singh', leads: 14, calls: 35, visits: 7, conversions: 4, score: 80 },
  { id: '3', name: 'Rohan Gupta', leads: 10, calls: 22, visits: 5, conversions: 2, score: 62 },
]

const ACTIVITY_ICONS: Record<string, JSX.Element> = {
  call: <Phone className="h-4 w-4 text-blue-500" />,
  message: <MessageSquare className="h-4 w-4 text-emerald-500" />,
  visit: <Calendar className="h-4 w-4 text-violet-500" />,
  follow_up: <Activity className="h-4 w-4 text-amber-500" />,
}

const OUTCOME_BADGE: Record<string, string> = {
  positive: 'bg-emerald-100 text-emerald-700',
  neutral: 'bg-muted text-muted-foreground',
  pending: 'bg-amber-100 text-amber-700',
  scheduled: 'bg-blue-100 text-blue-700',
}

export default function EffortPage() {
  const { user } = useAuthStore()
  const [tab, setTab] = useState('mine')

  const totalMinutes = MOCK_EFFORT_ENTRIES.reduce((s, e) => s + e.duration, 0)
  const calls = MOCK_EFFORT_ENTRIES.filter((e) => e.type === 'call').length
  const visits = MOCK_EFFORT_ENTRIES.filter((e) => e.type === 'visit').length

  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Effort Tracking</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Monitor agent activity and productivity</p>
      </div>

      {/* My Activity Strip */}
      <div className="bg-gradient-to-r from-brand-500/10 to-violet-500/10 border border-brand-200 dark:border-brand-800 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <UserAvatar name={user?.name || 'Me'} size="sm" />
          <div>
            <p className="font-semibold">{user?.name || 'My Activity'}</p>
            <p className="text-xs text-muted-foreground">This week</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Time', value: `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`, icon: Clock },
            { label: 'Calls Made', value: calls, icon: Phone },
            { label: 'Site Visits', value: visits, icon: Calendar },
            { label: 'Activities', value: MOCK_EFFORT_ENTRIES.length, icon: Activity },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3">
              <div className="bg-brand-100 dark:bg-brand-900/40 rounded-xl p-2">
                <s.icon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              </div>
              <div>
                <p className="text-lg font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="mine">My Activities</TabsTrigger>
          <TabsTrigger value="team">Team Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="mine" className="mt-6 space-y-3">
          {MOCK_EFFORT_ENTRIES.map((entry, i) => (
            <motion.div key={entry.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="hover:shadow-sm transition-shadow">
                <CardContent className="py-3 px-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-muted rounded-xl p-2 shrink-0">
                      {ACTIVITY_ICONS[entry.type] || <Activity className="h-4 w-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{entry.leadName}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${OUTCOME_BADGE[entry.outcome]}`}>
                          {entry.outcome}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{entry.note}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold">{entry.duration} min</p>
                      <p className="text-xs text-muted-foreground">{formatRelativeTime(entry.timestamp)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        <TabsContent value="team" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Agent Effort Scores</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {MOCK_AGENTS.map((agent, i) => (
                <motion.div key={agent.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/30 transition-colors"
                >
                  <span className="text-sm font-bold text-muted-foreground w-6 text-center">{i + 1}</span>
                  <UserAvatar name={agent.name} size="sm" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{agent.name}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                      <span>{agent.leads} leads</span>
                      <span>{agent.calls} calls</span>
                      <span>{agent.visits} visits</span>
                      <span className="text-emerald-600 font-medium">{agent.conversions} converted</span>
                    </div>
                  </div>
                  <div className="w-28 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Score</span>
                      <div className="flex items-center gap-0.5">
                        <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                        <span className="font-bold">{agent.score}</span>
                      </div>
                    </div>
                    <Progress value={agent.score} className="h-1.5" indicatorClassName={agent.score >= 80 ? 'bg-brand-500' : agent.score >= 60 ? 'bg-amber-500' : 'bg-rose-500'} />
                  </div>
                  <Button variant="ghost" size="icon"><ChevronRight className="h-4 w-4" /></Button>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
