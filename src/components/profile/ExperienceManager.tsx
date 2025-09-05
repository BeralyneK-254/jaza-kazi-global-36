import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog"
import { Calendar, Edit, Trash2, Plus, Building, MapPin } from "lucide-react"
import { ExperienceDTO } from "@/lib/api/auth"
import { addExperience, updateExperience, deleteExperience, getUserProfile } from "@/lib/api/auth"
import { toast } from "sonner"
import { useAuth } from "@/contexts/AuthContext"

interface ExperienceManagerProps {
  experiences: ExperienceDTO[]
  onUpdate: (experiences: ExperienceDTO[]) => void
}

export function ExperienceManager({ experiences, onUpdate }: ExperienceManagerProps) {
  const { user, setUser } = useAuth()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingExp, setEditingExp] = useState<ExperienceDTO | null>(null)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<ExperienceDTO>({
    title: '',
    description: '',
    organization: '',
    organization_url: '',
    start_date: '',
    end_date: '',
    still_working: false,
    years_experience: 0
  })

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      organization: '',
      organization_url: '',
      start_date: '',
      end_date: '',
      still_working: false,
      years_experience: 0
    })
  }

  const calculateYearsExperience = (startDate: string, endDate?: string, stillWorking?: boolean) => {
    const start = new Date(startDate)
    const end = stillWorking ? new Date() : new Date(endDate || new Date())
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffYears = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 365))
    return diffYears
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    try {
      // Calculate years of experience
      const yearsExp = calculateYearsExperience(
        formData.start_date, 
        formData.end_date, 
        formData.still_working
      )

      const experienceData = {
        ...formData,
        years_experience: yearsExp,
        end_date: formData.still_working ? '' : formData.end_date
      }

      console.log('Submitting experience:', { editingExp, editingIndex, experienceData })

      if (editingExp && editingIndex !== null) {
        // Update existing experience - always try API call first
        console.log('Updating experience with ID:', editingExp.id)
        console.log('Making API call to update experience')
        
        try {
          await updateExperience({
            experience: { ...experienceData, id: editingExp.id, user_id: user.user_id }
          })
          console.log('Experience updated via API successfully')
          
          // Optimistically update local state to avoid stale cache issues
          const updatedExperiences = experiences.map((e, i) =>
            i === editingIndex ? { ...experienceData, id: editingExp.id, user_id: user.user_id } : e
          )
          setUser({ ...user, experiences: updatedExperiences })
          onUpdate(updatedExperiences)
          
          toast.success("Experience updated successfully!")
          // Keep user on Experience tab after update
          try { localStorage.setItem('profileActiveTab', 'experience') } catch {}
          
          // Reset form state and close dialog
          setEditingExp(null)
          setEditingIndex(null)
          resetForm()
          setIsAddDialogOpen(false)
          
          // Background refresh to reconcile with server once cache invalidates
          getUserProfile(user.user_id).then((fresh) => {
            setUser(fresh)
            onUpdate(fresh.experiences || [])
          }).catch(() => {})
        } catch (apiError) {
          console.error('API update failed:', apiError)
          toast.error("Failed to update experience. Please try again.")
          throw apiError
        }
      } else {
        // Add new experience
        console.log('Adding new experience')
        const response = await addExperience({
          user_id: user.user_id,
          experience: experienceData
        })
        
        setUser(response.user)
        onUpdate(response.user.experiences || [])
        toast.success("Experience added successfully!")
        // Keep user on Experience tab after add
        try { localStorage.setItem('profileActiveTab', 'experience') } catch {}
        
        // Reset form state and close dialog
        resetForm()
        setIsAddDialogOpen(false)
      }
    } catch (error) {
      console.error('Error saving experience:', error)
      toast.error("Failed to save experience. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (exp: ExperienceDTO, index: number) => {
    setEditingExp(exp)
    setEditingIndex(index)
    setFormData({
      ...exp,
      start_date: exp.start_date ? new Date(exp.start_date).toISOString().split('T')[0] : '',
      end_date: exp.end_date && !exp.still_working ? new Date(exp.end_date).toISOString().split('T')[0] : ''
    })
    setIsAddDialogOpen(true)
  }

  const handleDelete = async (exp: ExperienceDTO, index: number) => {
    if (!user) return
    
    console.log('Deleting experience:', { exp, index })
    
    setLoading(true)
    try {
      // Always try API call first - treat all experiences as server-side
      console.log('Making API call to delete experience ID:', exp.id)
      try {
        await deleteExperience(exp.id)
        console.log('Experience deleted via API successfully')
        
        // Optimistically update local state
        const updatedExperiences = experiences.filter((_, i) => i !== index)
        setUser({ ...user, experiences: updatedExperiences })
        onUpdate(updatedExperiences)
        
        toast.success("Experience deleted successfully!")
        try { localStorage.setItem('profileActiveTab', 'experience') } catch {}
        
        // Background refresh to reconcile with server
        getUserProfile(user.user_id).then((fresh) => {
          setUser(fresh)
          onUpdate(fresh.experiences || [])
        }).catch(() => {})
      } catch (apiError) {
        console.error('API delete failed:', apiError)
        toast.error("Failed to delete experience. Please try again.")
        throw apiError
      }
    } catch (error) {
      console.error('Error deleting experience:', error)
      toast.error("Failed to delete experience. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="card-shadow">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Work Experience
          <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
            setIsAddDialogOpen(open)
            if (!open) {
              setEditingExp(null)
              setEditingIndex(null)
              resetForm()
            }
          }}>
            <DialogTrigger asChild>
              <Button variant="kenyan" size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Experience
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingExp ? 'Edit Experience' : 'Add Work Experience'}
                </DialogTitle>
                <DialogDescription>
                  Fill in your role, company, dates, and a brief description.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Job Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g. Senior Frontend Developer"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="organization">Company/Organization</Label>
                    <Input
                      id="organization"
                      value={formData.organization}
                      onChange={(e) => setFormData(prev => ({ ...prev, organization: e.target.value }))}
                      placeholder="e.g. Google Inc."
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="organization_url">Company Website (Optional)</Label>
                  <Input
                    id="organization_url"
                    type="url"
                    value={formData.organization_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, organization_url: e.target.value }))}
                    placeholder="https://company.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Job Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your role, responsibilities, and achievements..."
                    rows={4}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date</Label>
                    <Input
                      id="start_date"
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                      disabled={formData.still_working}
                      required={!formData.still_working}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="still_working"
                    checked={formData.still_working}
                    onCheckedChange={(checked) => setFormData(prev => ({ 
                      ...prev, 
                      still_working: checked,
                      end_date: checked ? '' : prev.end_date
                    }))}
                  />
                  <Label htmlFor="still_working">I currently work here</Label>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : editingExp ? 'Update' : 'Add'} Experience
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {experiences.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Building className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No work experience added yet</h3>
            <p className="text-sm">Add your work experience to showcase your professional background</p>
          </div>
        ) : (
          <div className="space-y-4">
            {experiences.map((exp, index) => (
              <Card key={exp.id || index} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Building className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{exp.title}</h4>
                        <p className="text-primary font-medium">{exp.organization}</p>
                        <p className="text-sm text-muted-foreground mt-1">{exp.description}</p>
                        
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(exp.start_date).toLocaleDateString()} - {
                              exp.still_working ? 'Present' : 
                              exp.end_date ? new Date(exp.end_date).toLocaleDateString() : 'Present'
                            }
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {exp.years_experience} years
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(exp, index)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(exp, index)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}