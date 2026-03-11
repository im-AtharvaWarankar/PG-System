import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Phone, MapPin, DollarSign, Calendar, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateLead } from '@/hooks/useLeads'

type Step = 1 | 2 | 3

const STEPS = ['Contact Info', 'Preferences', 'Done']

export default function CapturePage() {
  const [searchParams] = useSearchParams()
  const propertyId = searchParams.get('propertyId')
  const [step, setStep] = useState<Step>(1)

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    preferredLocation: '',
    budget: '',
    moveInDate: '',
    gender: '',
    notes: '',
  })

  const createLead = useCreateLead()

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [field]: e.target.value }))

  const handleNext = () => {
    if (step === 2) {
      createLead.mutate({
        name: form.name,
        email: form.email,
        phone: form.phone,
        source: 'website',
        status: 'new',
        priority: 'medium',
        preferredLocation: form.preferredLocation ? [form.preferredLocation] : [],
        budget: (form.budget || 'upto_5k') as any,
        moveInDate: form.moveInDate,
        notes: form.notes,
        preferredGender: (form.gender || 'unisex') as any,
        tags: [],
        activities: [],
      }, {
        onSuccess: () => setStep(3),
      })
    } else {
      setStep((p) => (p + 1) as Step)
    }
  }

  const isStep1Valid = form.name.trim() && form.phone.trim()
  const isStep2Valid = form.preferredLocation.trim() && form.budget

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-violet-50 dark:from-brand-950 dark:to-violet-950 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-500 to-violet-600 bg-clip-text text-transparent">Gharpayy</h1>
          <p className="text-muted-foreground font-medium mt-1">Find your perfect stay</p>
        </div>

        {step < 3 ? (
          <Card className="shadow-xl border-0">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 mb-4">
                {STEPS.map((s, i) => (
                  <div key={s} className="flex items-center gap-2">
                    <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      i + 1 < step ? 'bg-emerald-500 text-white' :
                      i + 1 === step ? 'bg-brand-500 text-white' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {i + 1 < step ? <CheckCircle className="h-4 w-4" /> : i + 1}
                    </div>
                    <span className={`text-xs font-medium ${i + 1 === step ? 'text-foreground' : 'text-muted-foreground'}`}>{s}</span>
                    {i < STEPS.length - 2 && <div className="flex-1 h-px bg-border w-6" />}
                  </div>
                ))}
              </div>
              <CardTitle className="text-lg">
                {step === 1 ? 'Tell us about yourself' : 'Your PG preferences'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {step === 1 && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Full Name *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input className="pl-9" placeholder="Your full name" value={form.name} onChange={update('name')} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Phone Number *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input className="pl-9" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={update('phone')} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Email Address</label>
                    <Input type="email" placeholder="your@email.com" value={form.email} onChange={update('email')} />
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Preferred Area *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input className="pl-9" placeholder="e.g. Koramangala, Bangalore" value={form.preferredLocation} onChange={update('preferredLocation')} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Monthly Budget *</label>
                    <Select value={form.budget} onValueChange={(v) => setForm((p) => ({ ...p, budget: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select budget range" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="upto_5k">Up to ₹5,000</SelectItem>
                        <SelectItem value="5k_10k">₹5,000 – ₹10,000</SelectItem>
                        <SelectItem value="10k_15k">₹10,000 – ₹15,000</SelectItem>
                        <SelectItem value="15k_20k">₹15,000 – ₹20,000</SelectItem>
                        <SelectItem value="20k_plus">₹20,000+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Move-in Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input className="pl-9" type="date" value={form.moveInDate} onChange={update('moveInDate')} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Gender Preference</label>
                    <Select value={form.gender} onValueChange={(v) => setForm((p) => ({ ...p, gender: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select preference" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male Only</SelectItem>
                        <SelectItem value="female">Female Only</SelectItem>
                        <SelectItem value="unisex">Mixed / Any</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Additional Notes</label>
                    <textarea
                      className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
                      rows={3}
                      placeholder="Any specific requirements..."
                      value={form.notes}
                      onChange={update('notes')}
                    />
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-2">
                {step > 1 && (
                  <Button variant="outline" className="flex-1" onClick={() => setStep((p) => (p - 1) as Step)}>
                    Back
                  </Button>
                )}
                <Button
                  className="flex-1 gradient-primary text-white"
                  onClick={handleNext}
                  disabled={(step === 1 && !isStep1Valid) || (step === 2 && (!isStep2Valid || createLead.isPending))}
                >
                  {createLead.isPending ? 'Submitting...' : step === 2 ? 'Submit Request' : 'Continue'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Card className="shadow-xl border-0 text-center">
              <CardContent className="pt-10 pb-8 space-y-4">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center mx-auto">
                  <CheckCircle className="h-10 w-10 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">You're All Set!</h2>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Thanks {form.name}! Our team will contact you on {form.phone} within 2 hours with personalized PG recommendations.
                  </p>
                </div>
                <div className="bg-muted/50 rounded-xl p-4 text-left space-y-2">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Your Preferences</p>
                  <p className="text-sm">📍 {form.preferredLocation}</p>
                  <p className="text-sm">💰 {form.budget}</p>
                  {form.moveInDate && <p className="text-sm">📅 {form.moveInDate}</p>}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
