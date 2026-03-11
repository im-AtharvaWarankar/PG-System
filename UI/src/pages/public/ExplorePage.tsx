import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, MapPin, SlidersHorizontal, Grid3X3, Map as MapIcon, Star, BedDouble, Wifi, Wind, Heart } from 'lucide-react'
import { useProperties } from '@/hooks/useProperties'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/utils'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix leaflet default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

export default function ExplorePage() {
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
  const [gender, setGender] = useState('all')
  const [budget, setBudget] = useState('all')
  const [saved, setSaved] = useState<Set<string>>(new Set())

  const { data: propsRes, isLoading } = useProperties({ search: search || undefined })
  const properties = propsRes?.data || []

  const filtered = properties.filter((p) => {
    if (gender !== 'all' && p.genderPolicy !== gender) return false
    if (budget !== 'all') {
      const max = parseInt(budget)
      if (p.priceRange?.min && p.priceRange.min > max) return false
    }
    return true
  })

  const toggleSave = (id: string) => setSaved((prev) => {
    const next = new Set(prev)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })

  const amenityIcons: Record<string, JSX.Element> = {
    WiFi: <Wifi className="h-3 w-3" />,
    AC: <Wind className="h-3 w-3" />,
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <Link to="/" className="text-lg font-bold bg-gradient-to-r from-brand-500 to-violet-600 bg-clip-text text-transparent shrink-0">
            Gharpayy
          </Link>
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9 h-9" placeholder="Search area, property or city..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={gender} onValueChange={setGender}>
            <SelectTrigger className="w-28 h-9"><SelectValue placeholder="Gender" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Gender</SelectItem>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="unisex">Unisex</SelectItem>
            </SelectContent>
          </Select>
          <Select value={budget} onValueChange={setBudget}>
            <SelectTrigger className="w-32 h-9"><SelectValue placeholder="Budget" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Budget</SelectItem>
              <SelectItem value="8000">Under ₹8,000</SelectItem>
              <SelectItem value="12000">Under ₹12,000</SelectItem>
              <SelectItem value="15000">Under ₹15,000</SelectItem>
              <SelectItem value="20000">Under ₹20,000</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-1 p-1 bg-muted rounded-lg shrink-0">
            <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="sm" className="h-7 px-2" onClick={() => setViewMode('grid')}>
              <Grid3X3 className="h-3.5 w-3.5" />
            </Button>
            <Button variant={viewMode === 'map' ? 'secondary' : 'ghost'} size="sm" className="h-7 px-2" onClick={() => setViewMode('map')}>
              <MapIcon className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <p className="text-sm text-muted-foreground mb-4">
          {isLoading ? 'Loading...' : `${filtered.length} properties found`}
        </p>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {isLoading ? (
              [...Array(6)].map((_, i) => <div key={i} className="h-64 rounded-2xl bg-muted animate-pulse" />)
            ) : filtered.map((prop, i) => {
              const thumb = prop.images?.find((img) => img.isPrimary)?.url || prop.images?.[0]?.url
              return (
                <motion.div key={prop.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Link to={`/property/${prop.id}`} className="block group">
                    <div className="bg-background rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-all">
                      <div className="relative h-48 bg-muted overflow-hidden">
                        {thumb ? (
                          <img src={thumb} alt={prop.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                            <BedDouble className="h-14 w-14" />
                          </div>
                        )}
                        <div className="absolute top-3 left-3 flex gap-1.5">
                          {prop.isVerified && <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">✓ Verified</span>}
                          <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full capitalize">{prop.genderPolicy}</span>
                        </div>
                        <button
                          onClick={(e) => { e.preventDefault(); toggleSave(prop.id) }}
                          className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm rounded-full p-1.5 hover:scale-110 transition-transform"
                        >
                          <Heart className={`h-4 w-4 ${saved.has(prop.id) ? 'fill-rose-500 text-rose-500' : 'text-foreground'}`} />
                        </button>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold mb-1 line-clamp-1">{prop.name}</h3>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                          <MapPin className="h-3 w-3" />
                          {prop.address?.locality}, {prop.address?.city}
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {(prop.amenities || []).slice(0, 3).map((a) => (
                            <span key={typeof a === 'string' ? a : a.name} className="flex items-center gap-1 text-[10px] bg-muted px-2 py-0.5 rounded-full">
                              {amenityIcons[typeof a === 'string' ? a : a.name] || null}
                              {typeof a === 'string' ? a : a.name}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-lg font-bold text-brand-600">{formatCurrency(prop.priceRange?.min || 0)}</span>
                            <span className="text-xs text-muted-foreground">/month onwards</span>
                          </div>
                          {prop.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              <span className="text-sm font-semibold">{prop.rating}</span>
                              <span className="text-xs text-muted-foreground">({prop.reviewCount})</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        ) : (
          <div className="h-[calc(100vh-160px)] rounded-2xl overflow-hidden border border-border">
            <MapContainer center={[12.9716, 77.5946]} zoom={12} className="w-full h-full z-0" scrollWheelZoom>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filtered.map((prop) => {
                const coords = prop.address?.coordinates
                if (!coords) return null
                return (
                  <Marker key={prop.id} position={[coords.lat, coords.lng]}>
                    <Popup>
                      <div className="text-sm">
                        <p className="font-semibold">{prop.name}</p>
                        <p className="text-gray-600 text-xs">{prop.address?.locality}</p>
                        <p className="font-bold text-brand-600 mt-1">{formatCurrency(prop.priceRange?.min || 0)}/mo</p>
                        <Link to={`/property/${prop.id}`} className="text-brand-500 text-xs hover:underline">View details →</Link>
                      </div>
                    </Popup>
                  </Marker>
                )
              })}
            </MapContainer>
          </div>
        )}
      </div>
    </div>
  )
}
