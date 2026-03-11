import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit, Eye, Trash2, MapPin, BedDouble, Star } from 'lucide-react'
import { useProperties, useDeleteProperty } from '@/hooks/useProperties'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { formatCurrency } from '@/utils'

export default function OwnerProperties() {
  const { data: propsRes, isLoading } = useProperties()
  const properties = propsRes?.data || []
  const deleteProperty = useDeleteProperty()

  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Properties</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{properties.length} properties listed</p>
        </div>
        <Button><Plus className="h-4 w-4" /> Add Property</Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">{[...Array(2)].map((_, i) => <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />)}</div>
      ) : properties.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No properties yet. Add your first property!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {properties.map((prop, i) => {
            const totalBeds = prop.totalBeds || 0
            const occupied = totalBeds - (prop.availableBeds || 0)
            const occupancyPct = totalBeds ? Math.round((occupied / totalBeds) * 100) : 0
            const thumb = prop.images?.find((img) => img.isPrimary)?.url || prop.images?.[0]?.url

            return (
              <motion.div key={prop.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <Card className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row">
                      {thumb && (
                        <div className="sm:w-48 h-36 sm:h-auto shrink-0 overflow-hidden bg-muted">
                          <img src={thumb} alt={prop.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="flex-1 p-5">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold">{prop.name}</h3>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                              <MapPin className="h-3 w-3" />
                              {prop.address?.locality}, {prop.address?.city}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={prop.status === 'active' ? 'success' : 'secondary'}>{prop.status}</Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-4">
                          <div>
                            <p className="text-xs text-muted-foreground">Total Beds</p>
                            <p className="font-bold">{totalBeds}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Occupied</p>
                            <p className="font-bold text-brand-600">{occupied}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Price Range</p>
                            <p className="font-bold text-sm">{formatCurrency(prop.priceRange?.min || 0)}+</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Rating</p>
                            <p className="font-bold flex items-center gap-1">
                              <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                              {prop.rating || 'N/A'}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1 mb-4">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Occupancy</span>
                            <span className="font-semibold">{occupancyPct}%</span>
                          </div>
                          <Progress value={occupancyPct} className="h-1.5" indicatorClassName={occupancyPct > 80 ? 'bg-emerald-500' : 'bg-amber-500'} />
                        </div>

                        <div className="flex gap-2">
                          <Button variant="outline" size="sm"><Eye className="h-4 w-4" /> View</Button>
                          <Button variant="outline" size="sm"><Edit className="h-4 w-4" /> Edit</Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteProperty.mutate(prop.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
