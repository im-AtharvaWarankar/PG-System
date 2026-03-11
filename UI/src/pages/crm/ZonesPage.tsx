import { useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Users, Building2, TrendingUp, Eye, Edit, Plus } from 'lucide-react'
import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { useZones } from '@/hooks/useZones'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatNumber } from '@/utils'
import type { Zone } from '@/types'

const ZONE_COLORS: Record<string, string> = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
}

function ZoneCard({ zone, onClick, active }: { zone: Zone; onClick: () => void; active: boolean }) {
  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
        active ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-border hover:border-brand-300 bg-background'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold text-sm">{zone.name}</p>
          <p className="text-xs text-muted-foreground">{zone.city}</p>
        </div>
        <Badge variant={zone.demandLevel === 'high' ? 'destructive' : zone.demandLevel === 'medium' ? 'warning' : 'success'}>
          {zone.demandLevel || 'low'} demand
        </Badge>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-lg font-bold">{zone.activeLeads || 0}</p>
          <p className="text-[10px] text-muted-foreground">Leads</p>
        </div>
        <div>
          <p className="text-lg font-bold">{zone.properties || 0}</p>
          <p className="text-[10px] text-muted-foreground">Properties</p>
        </div>
        <div>
          <p className="text-lg font-bold">{zone.availableBeds || 0}</p>
          <p className="text-[10px] text-muted-foreground">Beds</p>
        </div>
      </div>
    </motion.div>
  )
}

export default function ZonesPage() {
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null)
  const { data: zonesRes, isLoading } = useZones()
  const zones: Zone[] = zonesRes?.data || []

  const center: [number, number] = [12.9716, 77.5946] // Bengaluru

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Zone Management</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{zones.length} zones configured</p>
        </div>
        <Button><Plus className="h-4 w-4" /> Add Zone</Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Active Leads', value: zones.reduce((s, z) => s + (z.activeLeads || 0), 0), icon: Users, color: 'from-brand-500 to-violet-500' },
          { label: 'Total Properties', value: zones.reduce((s, z) => s + (z.properties || 0), 0), icon: Building2, color: 'from-emerald-400 to-teal-500' },
          { label: 'Available Beds', value: zones.reduce((s, z) => s + (z.availableBeds || 0), 0), icon: TrendingUp, color: 'from-amber-400 to-orange-500' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <div className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white/80">{s.label}</p>
                  <p className="text-2xl font-bold mt-1">{formatNumber(s.value)}</p>
                </div>
                <div className="bg-white/20 rounded-xl p-2"><s.icon className="h-5 w-5" /></div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Zone List */}
        <div className="xl:col-span-1 space-y-3">
          {isLoading ? (
            [...Array(3)].map((_, i) => <div key={i} className="h-28 rounded-2xl bg-muted animate-pulse" />)
          ) : (
            zones.map((zone) => (
              <ZoneCard key={zone.id} zone={zone} active={selectedZone?.id === zone.id} onClick={() => setSelectedZone(zone)} />
            ))
          )}
        </div>

        {/* Map */}
        <div className="xl:col-span-2">
          <Card className="overflow-hidden h-[500px]">
            <MapContainer center={center} zoom={12} className="w-full h-full z-0" scrollWheelZoom>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {zones.map((zone) => {
                const coords = zone.coordinates
                if (!coords || coords.length < 2) return null
                const lat = coords[0]
                const lng = coords[1]
                const color = ZONE_COLORS[zone.demandLevel || 'low']
                return (
                  <Circle
                    key={zone.id}
                    center={[lat, lng]}
                    radius={2000}
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.2, weight: 2 }}
                  >
                    <Popup>
                      <div className="text-sm font-semibold">{zone.name}</div>
                      <div className="text-xs text-gray-600 mt-1">
                        Leads: {zone.activeLeads} · Properties: {zone.properties}
                      </div>
                      <div className="text-xs text-gray-600">Available beds: {zone.availableBeds}</div>
                    </Popup>
                  </Circle>
                )
              })}
            </MapContainer>
          </Card>
        </div>
      </div>

      {/* Selected zone details */}
      {selectedZone && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-brand-500" />
                  {selectedZone.name} — Details
                </CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm"><Eye className="h-4 w-4" /> View Leads</Button>
                  <Button variant="outline" size="sm"><Edit className="h-4 w-4" /> Edit Zone</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {[
                  { label: 'Active Leads', value: selectedZone.activeLeads || 0 },
                  { label: 'Properties', value: selectedZone.properties || 0 },
                  { label: 'Available Beds', value: selectedZone.availableBeds || 0 },
                  { label: 'Demand Level', value: selectedZone.demandLevel || 'low' },
                ].map((s) => (
                  <div key={s.label} className="text-center p-4 bg-muted/30 rounded-2xl">
                    <p className="text-2xl font-bold capitalize">{s.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
