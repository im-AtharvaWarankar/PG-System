import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Building2, BedDouble, ChevronRight, ChevronDown, Plus, Settings, Wifi, Wind, Car, Utensils } from 'lucide-react'
import { useProperties } from '@/hooks/useProperties'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { formatCurrency } from '@/utils'
import type { Property, Room, Bed } from '@/types'

const BED_STATUS_COLOR: Record<string, string> = {
  available: 'bg-emerald-500',
  occupied: 'bg-brand-500',
  reserved: 'bg-amber-500',
  maintenance: 'bg-rose-500',
}

function BedChip({ bed }: { bed: Bed }) {
  return (
    <div className={`relative flex flex-col items-center justify-center w-14 h-14 rounded-xl border-2 cursor-pointer transition-all hover:scale-105 ${
      bed.status === 'available' ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' :
      bed.status === 'occupied' ? 'border-brand-400 bg-brand-50 dark:bg-brand-900/20' :
      bed.status === 'reserved' ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20' :
      'border-rose-400 bg-rose-50 dark:bg-rose-900/20'
    }`}>
      <BedDouble className="h-5 w-5 text-muted-foreground" />
      <span className="text-[10px] font-bold mt-0.5">{bed.bedNumber}</span>
      <span className={`absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-background ${BED_STATUS_COLOR[bed.status]}`} />
    </div>
  )
}

function RoomRow({ room }: { room: Room }) {
  const [open, setOpen] = useState(false)
  const occupiedBeds = room.beds?.filter((b) => b.status === 'occupied').length || 0
  const totalBeds = room.beds?.length || room.totalBeds
  const pct = totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors text-left"
      >
        <div className="flex-1 grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Room</p>
            <p className="text-sm font-semibold">{room.roomNumber}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Type</p>
            <p className="text-sm capitalize">{room.roomType}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Beds</p>
            <p className="text-sm">{occupiedBeds}/{totalBeds} occupied</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-muted-foreground mb-1">Occupancy</p>
            <Progress value={pct} className="h-1.5" indicatorClassName={pct > 80 ? 'bg-rose-500' : pct > 50 ? 'bg-amber-500' : 'bg-emerald-500'} />
          </div>
        </div>
        <div className="shrink-0">
          {open ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border bg-muted/20"
          >
            <div className="p-4 flex flex-wrap gap-3">
              {(room.beds || []).map((bed) => <BedChip key={bed.id} bed={bed} />)}
              {(room.beds || []).length === 0 && (
                <p className="text-sm text-muted-foreground">No bed data available</p>
              )}
            </div>
            <div className="px-4 pb-4 flex flex-wrap gap-5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Available</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-brand-500" /> Occupied</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" /> Reserved</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-500" /> Maintenance</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function PropertyCard({ property }: { property: Property }) {
  const [open, setOpen] = useState(false)
  const totalBeds = property.stats?.totalBeds || 0
  const occupiedBeds = property.stats?.occupiedBeds || 0
  const occupancyPct = totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0

  const amenityIcons: Record<string, JSX.Element> = {
    wifi: <Wifi className="h-3.5 w-3.5" />,
    ac: <Wind className="h-3.5 w-3.5" />,
    parking: <Car className="h-3.5 w-3.5" />,
    meals: <Utensils className="h-3.5 w-3.5" />,
  }

  return (
    <Card>
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold">{property.name}</h3>
            <p className="text-sm text-muted-foreground">{property.address?.area}, {property.address?.city}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={property.status === 'active' ? 'success' : 'secondary'}>{property.status}</Badge>
            <Button variant="ghost" size="icon"><Settings className="h-4 w-4" /></Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-3 space-y-4">
        {/* Stats row */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Total Beds', value: totalBeds },
            { label: 'Occupied', value: occupiedBeds },
            { label: 'Available', value: property.stats?.availableBeds || 0 },
            { label: 'Maintenance', value: property.stats?.maintenanceBeds || 0 },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Overall Occupancy</span>
            <span className="font-semibold text-foreground">{occupancyPct}%</span>
          </div>
          <Progress value={occupancyPct} className="h-2" indicatorClassName={occupancyPct > 80 ? 'bg-rose-500' : occupancyPct > 50 ? 'bg-amber-500' : 'bg-emerald-500'} />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {(property.amenities || []).slice(0, 4).map((a) => (
              <span key={a} className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded-full capitalize">
                {amenityIcons[a.toLowerCase()] || null} {a}
              </span>
            ))}
            {(property.amenities || []).length > 4 && (
              <span className="text-xs text-muted-foreground">+{(property.amenities || []).length - 4} more</span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-brand-600 font-medium"
            onClick={() => setOpen((p) => !p)}
          >
            {open ? 'Hide' : 'Show'} Rooms {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden space-y-3"
            >
              <div className="pt-3 border-t border-border space-y-3">
                {(property.rooms || []).map((room) => <RoomRow key={room.id} room={room} />)}
                {(property.rooms || []).length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No room data available</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}

export default function InventoryPage() {
  const { data: propsRes, isLoading } = useProperties()
  const properties = propsRes?.data || []

  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{properties.length} properties managed</p>
        </div>
        <Button><Plus className="h-4 w-4" /> Add Property</Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">{[...Array(2)].map((_, i) => <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />)}</div>
      ) : properties.length === 0 ? (
        <div className="text-center py-20">
          <Building2 className="h-14 w-14 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground">No properties found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {properties.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <PropertyCard property={p} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
