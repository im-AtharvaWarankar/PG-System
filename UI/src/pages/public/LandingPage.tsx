import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, MapPin, Star, ShieldCheck, Zap, Heart, ArrowRight, Building2, Users, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const CITY_BUTTONS = ['Bangalore', 'Mumbai', 'Pune', 'Hyderabad', 'Chennai', 'Delhi']

const FEATURES = [
  { icon: ShieldCheck, title: 'Verified Properties', desc: '100% verified listings with physical inspection and document verification.' },
  { icon: Zap, title: 'Instant Booking', desc: 'Book your bed in minutes with digital agreements and instant confirmation.' },
  { icon: Heart, title: 'No Brokerage', desc: 'Zero brokerage fees. Pay only rent and deposit to the property owner.' },
]

const STATS = [
  { label: 'Active Listings', value: '12,000+', icon: Building2 },
  { label: 'Happy Tenants', value: '50,000+', icon: Users },
  { label: 'Cities Covered', value: '12', icon: MapPin },
  { label: 'Verified Owners', value: '3,500+', icon: ShieldCheck },
]

const TESTIMONIALS = [
  { name: 'Aarav Sharma', role: 'Software Engineer', quote: 'Found my perfect PG in Koramangala within 2 days. The virtual tour feature saved me so much time!', rating: 5, avatar: 'AS' },
  { name: 'Priya Singh', role: 'MBA Student', quote: 'As a girl moving to a new city, I was worried about safety. Gharpayy\'s verified listings gave me confidence.', rating: 5, avatar: 'PS' },
  { name: 'Rahul Mehta', role: 'Product Manager', quote: 'Transparent pricing, no hidden charges. The support team was very responsive throughout.', rating: 4, avatar: 'RM' },
]

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState('Bangalore')

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="text-xl font-bold bg-gradient-to-r from-brand-500 to-violet-600 bg-clip-text text-transparent">
            Gharpayy
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link to="/explore" className="text-muted-foreground hover:text-foreground transition-colors">Explore</Link>
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#testimonials" className="text-muted-foreground hover:text-foreground transition-colors">Reviews</a>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/auth"><Button variant="ghost" size="sm">Login</Button></Link>
            <Link to="/capture"><Button size="sm" className="gradient-primary text-white">List Your PG</Button></Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-block bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-brand-200 dark:border-brand-800">
              🏠 India's Most Trusted PG Platform
            </span>
            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-bold leading-tight mb-6">
              Find Your Perfect{' '}
              <span className="bg-gradient-to-r from-brand-500 to-violet-600 bg-clip-text text-transparent">
                PG / Hostel
              </span>{' '}
              Stay
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
              Discover 12,000+ verified paying guest accommodations, hostels, and shared apartments across 12 Indian cities. No brokerage, instant booking.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto bg-background rounded-2xl shadow-2xl border border-border p-2 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-9 border-0 shadow-none bg-transparent focus-visible:ring-0 text-base"
                  placeholder="Search area, locality or property..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Link to={`/explore?q=${encodeURIComponent(searchQuery)}&city=${selectedCity}`}>
                <Button size="lg" className="gradient-primary text-white px-8 rounded-xl">
                  Search
                </Button>
              </Link>
            </div>

            {/* City chips */}
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {CITY_BUTTONS.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCity(c)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    selectedCity === c
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'border-border text-muted-foreground hover:border-brand-400 hover:text-foreground'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-4 gap-6">
          {STATS.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="bg-brand-100 dark:bg-brand-900/30 rounded-2xl p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                <stat.icon className="h-6 w-6 text-brand-600 dark:text-brand-400" />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-3">Why Choose Gharpayy?</h2>
          <p className="text-muted-foreground text-center mb-12">Everything you need for a hassle-free PG search</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="bg-gradient-to-br from-brand-500 to-violet-500 rounded-2xl p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center text-white">
                  <f.icon className="h-8 w-8" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">What Our Tenants Say</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-background rounded-2xl p-6 border border-border shadow-sm"
              >
                <div className="flex gap-0.5 mb-3">
                  {[...Array(t.rating)].map((_, j) => <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-sm text-muted-foreground mb-4">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-brand-100 dark:bg-brand-900 flex items-center justify-center font-semibold text-brand-700 dark:text-brand-300 text-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center bg-gradient-to-br from-brand-500 to-violet-600 rounded-3xl p-10 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Find Your New Home?</h2>
          <p className="text-white/80 mb-8">Join 50,000+ happy tenants who found their perfect PG through Gharpayy.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/explore">
              <Button size="lg" className="bg-white text-brand-600 hover:bg-white/90 font-semibold">
                Explore PGs <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
            <Link to="/capture">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                List Your Property
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm font-bold bg-gradient-to-r from-brand-500 to-violet-600 bg-clip-text text-transparent">Gharpayy</p>
          <p className="text-xs text-muted-foreground">© 2026 Gharpayy. All rights reserved.</p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
