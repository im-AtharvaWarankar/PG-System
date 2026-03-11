import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Star, BedDouble, Shield, Wifi, Wind, Car, Utensils, Check, Phone, MessageCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import { useProperty } from '@/hooks/useProperties'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { formatCurrency } from '@/utils'

const AMENITY_ICONS: Record<string, JSX.Element> = {
  WiFi: <Wifi className="h-5 w-5" />,
  AC: <Wind className="h-5 w-5" />,
  Parking: <Car className="h-5 w-5" />,
  Meals: <Utensils className="h-5 w-5" />,
}

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: propRes, isLoading } = useProperty(id || '')
  const property = propRes?.data
  const [imgIdx, setImgIdx] = useState(0)

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin h-8 w-8 border-2 border-brand-500 border-t-transparent rounded-full" /></div>
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Property not found</p>
        <Link to="/explore"><Button>Browse Properties</Button></Link>
      </div>
    )
  }

  const images = property.images || []

  return (
    <div className="min-h-screen bg-background">
      {/* Back nav */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <Link to="/explore"><Button variant="ghost" size="sm"><ChevronLeft className="h-4 w-4" /> Back to Explore</Button></Link>
        <h1 className="font-semibold text-sm line-clamp-1">{property.name}</h1>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
        {/* Image gallery */}
        {images.length > 0 && (
          <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden bg-muted group">
            <img src={images[imgIdx]?.url} alt={images[imgIdx]?.alt} className="w-full h-full object-cover" />
            {images.length > 1 && (
              <>
                <button onClick={() => setImgIdx((p) => (p - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-background/80 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button onClick={() => setImgIdx((p) => (p + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-background/80 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_, i) => (
                    <button key={i} onClick={() => setImgIdx(i)}
                      className={`h-1.5 rounded-full transition-all ${i === imgIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`} />
                  ))}
                </div>
              </>
            )}
            {property.isVerified && (
              <div className="absolute top-4 left-4 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                <Shield className="h-3.5 w-3.5" /> Verified
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-bold">{property.name}</h1>
                  <div className="flex items-center gap-1 text-muted-foreground mt-1">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">{property.address?.locality}, {property.address?.city}</span>
                  </div>
                </div>
                {property.rating && (
                  <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-xl">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="font-bold">{property.rating}</span>
                    <span className="text-xs text-muted-foreground">({property.reviewCount} reviews)</span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge variant="success" className="capitalize">{property.status}</Badge>
                <Badge variant="secondary" className="capitalize">{property.genderPolicy}</Badge>
                <Badge variant="secondary" className="capitalize">{property.furnishing}</Badge>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="font-semibold mb-2">About this Property</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{property.description}</p>
            </div>

            {/* Amenities */}
            <div>
              <h2 className="font-semibold mb-3">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(property.amenities || []).map((a) => {
                  const name = typeof a === 'string' ? a : a.name
                  return (
                    <div key={name} className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/50 border border-border">
                      <div className="text-brand-500">{AMENITY_ICONS[name] || <Check className="h-5 w-5" />}</div>
                      <span className="text-sm font-medium">{name}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* House Rules */}
            {property.rules && property.rules.length > 0 && (
              <div>
                <h2 className="font-semibold mb-3">House Rules</h2>
                <ul className="space-y-2">
                  {property.rules.map((rule, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" /> {rule}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Booking sidebar */}
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-5 space-y-4">
                <div>
                  <p className="text-2xl font-bold text-brand-600">{formatCurrency(property.priceRange?.min || 0)}</p>
                  <p className="text-xs text-muted-foreground">per month onwards</p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Beds</span>
                    <span className="font-semibold">{property.totalBeds}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Available Now</span>
                    <span className="font-semibold text-emerald-600">{property.availableBeds}</span>
                  </div>
                </div>
                <Progress
                  value={property.totalBeds ? Math.round(((property.totalBeds - (property.availableBeds || 0)) / property.totalBeds) * 100) : 0}
                  className="h-2"
                  indicatorClassName="bg-brand-500"
                />
                <p className="text-xs text-center text-muted-foreground">Only {property.availableBeds} beds left!</p>
                <Link to={`/capture?propertyId=${property.id}`} className="block">
                  <Button className="w-full gradient-primary text-white">Book Now</Button>
                </Link>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1"><Phone className="h-4 w-4" /> Call</Button>
                  <Button variant="outline" className="flex-1"><MessageCircle className="h-4 w-4" /> Chat</Button>
                </div>
              </CardContent>
            </Card>

            {property.address?.coordinates && (
              <Card className="overflow-hidden h-48">
                <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground text-sm gap-2">
                  <MapPin className="h-4 w-4" /> {property.address.locality}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
