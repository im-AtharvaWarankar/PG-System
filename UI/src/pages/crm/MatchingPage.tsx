import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Sliders, Star, BedDouble, MapPin, Wifi, Wind, Car, Utensils, CheckCircle } from 'lucide-react'
import { useMatching } from '@/hooks/useMatching'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { formatCurrency } from '@/utils'
import type { MatchingCriteria } from '@/types'

export default function MatchingPage() {
  const [criteria, setCriteria] = useState<Partial<MatchingCriteria>>({})
  const [searched, setSearched] = useState(false)

  const { data: resultsRes, isFetching, refetch } = useMatching(criteria, { enabled: searched })
  const results = resultsRes?.data || []

  const handleSearch = () => {
    setSearched(true)
    refetch()
  }

  const amenityIcons: Record<string, JSX.Element> = {
    wifi: <Wifi className="h-3.5 w-3.5" />,
    ac: <Wind className="h-3.5 w-3.5" />,
    parking: <Car className="h-3.5 w-3.5" />,
    meals: <Utensils className="h-3.5 w-3.5" />,
  }

  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Smart Matching</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Find the perfect bed for a lead based on preferences and budget</p>
      </div>

      {/* Search Form */}
      <Card>
        <CardContent className="pt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Area / Zone</label>
              <Input
                placeholder="e.g. Koramangala"
                value={criteria.preferredArea || ''}
                onChange={(e) => setCriteria((p) => ({ ...p, preferredArea: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Max Budget (₹/mo)</label>
              <Input
                type="number"
                placeholder="e.g. 12000"
                value={criteria.maxBudget || ''}
                onChange={(e) => setCriteria((p) => ({ ...p, maxBudget: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Room Type</label>
              <Select value={criteria.roomType || ''} onValueChange={(v) => setCriteria((p) => ({ ...p, roomType: v as any }))}>
                <SelectTrigger><SelectValue placeholder="Any type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any</SelectItem>
                  <SelectItem value="single">Single</SelectItem>
                  <SelectItem value="double">Double</SelectItem>
                  <SelectItem value="triple">Triple</SelectItem>
                  <SelectItem value="dormitory">Dormitory</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Gender</label>
              <Select value={criteria.gender || ''} onValueChange={(v) => setCriteria((p) => ({ ...p, gender: v as any }))}>
                <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => { setCriteria({}); setSearched(false) }}>
              Clear
            </Button>
            <Button onClick={handleSearch} disabled={isFetching}>
              <Search className="h-4 w-4" />
              {isFetching ? 'Searching...' : 'Find Matches'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {searched && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {isFetching ? 'Searching...' : `${results.length} matches found`}
            </p>
            <Button variant="outline" size="sm"><Sliders className="h-4 w-4" /> Sort by Score</Button>
          </div>

          {isFetching ? (
            <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-36 rounded-2xl bg-muted animate-pulse" />)}</div>
          ) : results.length === 0 ? (
            <div className="text-center py-16">
              <BedDouble className="h-14 w-14 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No matching beds found. Try adjusting your criteria.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((match, i) => (
                <motion.div key={match.bed.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                  <Card className="overflow-hidden hover:shadow-md transition-shadow">
                    <CardContent className="p-0">
                      <div className="flex items-stretch">
                        {/* Score bar */}
                        <div className="w-2 bg-gradient-to-b from-brand-500 to-violet-500 shrink-0" />
                        <div className="flex-1 p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
                          <div className="sm:col-span-2">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">Bed #{match.bed.bedNumber}</h3>
                              <Badge variant="success">Available</Badge>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                              <MapPin className="h-3 w-3" />
                              {match.propertyName} · Room {match.roomNumber}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {(match.amenities || []).slice(0, 4).map((a: string) => (
                                <span key={a} className="flex items-center gap-1 text-[10px] bg-muted px-2 py-0.5 rounded-full capitalize">
                                  {amenityIcons[a.toLowerCase()]} {a}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="text-center">
                            <p className="text-xl font-bold">{formatCurrency(match.bed.monthlyRent)}</p>
                            <p className="text-xs text-muted-foreground">per month</p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Match Score</span>
                              <div className="flex items-center gap-1">
                                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                                <span className="font-bold">{match.score}%</span>
                              </div>
                            </div>
                            <Progress value={match.score} className="h-2" indicatorClassName={match.score >= 80 ? 'bg-emerald-500' : match.score >= 60 ? 'bg-amber-500' : 'bg-rose-500'} />
                            <div className="flex gap-2 pt-1">
                              <Button size="sm" className="flex-1">
                                <CheckCircle className="h-4 w-4" /> Assign
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
