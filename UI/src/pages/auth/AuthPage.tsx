import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/store/authStore'

type Mode = 'login' | 'signup'

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const { login } = useAuthStore()
  const navigate = useNavigate()

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Mock auth
    await new Promise((r) => setTimeout(r, 800))
    login(
      {
        id: 'agent-001',
        name: form.name || 'Demo Agent',
        email: form.email || 'agent@gharpayy.com',
        role: 'agent',
        phone: form.phone,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      'mock-token-xyz'
    )
    setLoading(false)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-violet-50 dark:from-gray-950 dark:via-gray-900 dark:to-violet-950 flex">
      {/* Left panel — hidden on small screens */}
      <div className="hidden lg:flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-brand-600 to-violet-700 text-white p-12">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="max-w-sm text-center">
          <h1 className="text-4xl font-bold mb-4">Gharpayy CRM</h1>
          <p className="text-white/80 text-lg mb-10">
            India's most powerful platform for PG booking management. Manage leads, inventory, and bookings in one place.
          </p>
          <div className="grid grid-cols-2 gap-4 text-left">
            {['Lead Management', 'Smart Matching', 'Kanban Pipeline', 'Real-time Analytics', 'Owner Portal', 'Zone Intelligence'].map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm text-white/90">
                <div className="h-1.5 w-1.5 rounded-full bg-white/60" />
                {f}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right panel — sign in/up form */}
      <div className="flex-1 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-brand-500 to-violet-600 bg-clip-text text-transparent">Gharpayy</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              {mode === 'login' ? 'Welcome back! Log in to continue.' : 'Create your account to get started.'}
            </p>
          </div>

          {/* Mode toggle */}
          <div className="flex bg-muted rounded-xl p-1 mb-6">
            {(['login', 'signup'] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg capitalize transition-all ${
                  mode === m ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <Card className="shadow-lg border-0">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {mode === 'signup' && (
                    <motion.div key="name" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="space-y-1.5 pb-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Full Name</label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input className="pl-9" placeholder="Your full name" value={form.name} onChange={update('name')} required />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input className="pl-9" type="email" placeholder="your@email.com" value={form.email} onChange={update('email')} required />
                  </div>
                </div>

                <AnimatePresence mode="popLayout">
                  {mode === 'signup' && (
                    <motion.div key="phone" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="space-y-1.5 pb-1">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Phone Number</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input className="pl-9" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={update('phone')} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      className="pl-9 pr-10"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={mode === 'signup' ? 'Create a strong password' : 'Enter your password'}
                      value={form.password}
                      onChange={update('password')}
                      required
                    />
                    <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'login' && (
                  <div className="text-right">
                    <button type="button" className="text-xs text-brand-600 hover:underline">Forgot password?</button>
                  </div>
                )}

                <Button type="submit" className="w-full gradient-primary text-white" disabled={loading}>
                  {loading ? (
                    <span className="flex items-center gap-2"><span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                  ) : (
                    <span className="flex items-center gap-2">{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight className="h-4 w-4" /></span>
                  )}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                  <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="text-brand-600 font-semibold hover:underline">
                    {mode === 'login' ? 'Sign Up' : 'Sign In'}
                  </button>
                </p>
              </form>
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground mt-6">
            By continuing, you agree to Gharpayy's Terms of Service and Privacy Policy.
          </p>
        </motion.div>
      </div>
    </div>
  )
}
