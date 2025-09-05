import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Camera, Edit, Save, Star, MapPin, Calendar, Globe } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { updateFreelancerProfile, updateClientProfile, getUserProfile } from "@/lib/api/auth"
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { ExperienceManager } from "@/components/profile/ExperienceManager"
import { ProfilePreview } from "@/components/profile/ProfilePreview"

// Hierarchical Skills Structure
const skillCategories = {
  'Software Development': {
    'Programming Languages': ['JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin', 'Dart', 'C++', 'C', 'Scala', 'R', 'MATLAB', 'Perl', 'Shell/Bash'],
    'Frontend Technologies': ['React', 'Vue.js', 'Angular', 'Svelte', 'Next.js', 'Nuxt.js', 'HTML5', 'CSS3', 'SASS/SCSS', 'Less', 'Tailwind CSS', 'Bootstrap', 'Material UI', 'Chakra UI', 'Ant Design', 'jQuery'],
    'Backend Technologies': ['Node.js', 'Express.js', 'Django', 'Flask', 'FastAPI', 'Spring Boot', 'Laravel', 'Ruby on Rails', 'ASP.NET', 'Gin', 'Fiber', 'Koa.js', 'NestJS'],
    'Databases': ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Redis', 'Cassandra', 'DynamoDB', 'Elasticsearch', 'Neo4j', 'CouchDB', 'InfluxDB'],
    'Mobile Development': ['React Native', 'Flutter', 'Ionic', 'Xamarin', 'Swift (iOS)', 'Objective-C', 'Android (Java)', 'Android (Kotlin)', 'Cordova/PhoneGap'],
    'DevOps & Cloud': ['AWS', 'Google Cloud', 'Azure', 'Docker', 'Kubernetes', 'Jenkins', 'GitLab CI', 'GitHub Actions', 'Terraform', 'Ansible', 'Linux'],
    'Tools & Testing': ['Git', 'GitHub', 'REST APIs', 'GraphQL', 'Testing', 'Jest', 'Cypress', 'Selenium', 'Unit Testing', 'Integration Testing']
  },
  'Content Writing': {
    'Writing Types': ['Technical Writing', 'Content Writing', 'Copywriting', 'SEO Writing', 'Blog Writing', 'Creative Writing', 'Grant Writing', 'Academic Writing'],
    'Content Marketing': ['Social Media Content', 'Email Marketing', 'Content Strategy', 'Brand Storytelling', 'Newsletter Writing', 'Press Releases'],
    'SEO & Analytics': ['SEO', 'Keyword Research', 'Content Optimization', 'Google Analytics', 'Content Performance Analysis'],
    'Industries': ['Healthcare Writing', 'Tech Writing', 'Finance Writing', 'Travel Writing', 'E-commerce Content', 'B2B Writing']
  },
  'Statistics & Data Analysis': {
    'Core Statistics': ['Descriptive Statistics', 'Inferential Statistics', 'Hypothesis Testing', 'Regression Analysis', 'Time Series Analysis', 'Statistical Modeling'],
    'Data Science': ['Data Analysis', 'Data Science', 'Machine Learning', 'Deep Learning', 'Predictive Analytics', 'Data Mining'],
    'Tools & Technologies': ['Python', 'R', 'SQL', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Tableau', 'Power BI', 'SPSS', 'SAS'],
    'Specialized Areas': ['A/B Testing', 'Survey Analysis', 'Market Research', 'Financial Analysis', 'Risk Analysis', 'Quality Control']
  },
  'Design & Creative': {
    'UI/UX Design': ['UI/UX Design', 'User Research', 'Wireframing', 'Prototyping', 'User Testing', 'Information Architecture'],
    'Design Tools': ['Figma', 'Adobe XD', 'Sketch', 'Photoshop', 'Illustrator', 'InDesign', 'After Effects', 'Premiere Pro', 'Canva', 'Framer'],
    'Design Specialties': ['Brand Design', 'Logo Design', 'Web Design', 'Mobile Design', 'Print Design', 'Motion Graphics']
  },
  'Digital Marketing': {
    'Advertising': ['Google Ads', 'Facebook Ads', 'Instagram Marketing', 'LinkedIn Marketing', 'Twitter Marketing', 'TikTok Marketing'],
    'Marketing Strategy': ['SEO', 'SEM', 'Content Marketing', 'Email Marketing', 'Affiliate Marketing', 'Influencer Marketing'],
    'Analytics': ['Google Analytics', 'Social Media Analytics', 'Conversion Optimization', 'Marketing Automation']
  },
  'Project Management': {
    'Methodologies': ['Agile', 'Scrum', 'Kanban', 'Waterfall', 'Lean'],
    'Tools': ['Jira', 'Asana', 'Trello', 'Monday.com', 'Microsoft Project', 'Slack', 'Microsoft Teams'],
    'Skills': ['Project Planning', 'Risk Management', 'Team Leadership', 'Budget Management', 'Stakeholder Management']
  },
  'Business & Consulting': {
    'Analysis': ['Business Analysis', 'Financial Analysis', 'Market Research', 'Strategic Planning', 'Process Improvement'],
    'Sales & Customer': ['Sales', 'Customer Service', 'Lead Generation', 'CRM', 'Account Management'],
    'Systems': ['ERP', 'Business Intelligence', 'Operations Management', 'Supply Chain Management']
  },
  'Languages': {
    'African Languages': ['English', 'Swahili', 'Afrikaans', 'Amharic', 'Hausa', 'Yoruba'],
    'European Languages': ['French', 'Spanish', 'German', 'Portuguese', 'Italian', 'Dutch', 'Russian'],
    'Asian Languages': ['Chinese', 'Japanese', 'Korean', 'Hindi', 'Arabic', 'Thai', 'Vietnamese']
  }
}

// Get all available skills from the hierarchical structure
const getAllSkills = () => {
  const allSkills: string[] = []
  Object.values(skillCategories).forEach(category => {
    Object.values(category).forEach(skills => {
      allSkills.push(...skills)
    })
  })
  return [...new Set(allSkills)] // Remove duplicates
}

export default function Profile() {
  const { user, setUser } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('')
  const [showPreview, setShowPreview] = useState(false)
  const [previewType, setPreviewType] = useState<'own' | 'client'>('own')
  const [activeTab, setActiveTab] = useState<string>(() => localStorage.getItem('profileActiveTab') || (showPreview ? 'preview' : 'profile'))
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    bio: user?.bio || '',
    skills: user?.skills || [],
    location: user?.location || { city: '', region: '', country: '', postal_code: '' },
    client_type: 'INDIVIDUAL' as 'INDIVIDUAL' | 'ORGANIZATION',
    company_name: '',
    company_description: '',
    job_preferences: user?.job_preferences || [],
    service_interests: [] as string[],
    experiences: user?.experiences || []
  })

  // Function to refresh profile data
  const refreshProfile = async () => {
    if (!user?.user_id) return
    
    try {
      setLoadingProfile(true)
      const fullUser = await getUserProfile(user.user_id)
      console.log('Refreshed profile data:', fullUser);
      setUser(fullUser)
    } catch (error) {
      console.error('Failed to refresh profile:', error)
      toast.error('Failed to refresh profile data')
    } finally {
      setLoadingProfile(false)
    }
  }

  // Fetch full profile data on component mount
  useEffect(() => {
    const fetchFullProfile = async () => {
      if (user?.user_id) {
        await refreshProfile()
      } else {
        setLoadingProfile(false)
      }
    }

    fetchFullProfile()
  }, []) // Remove dependencies to prevent infinite loop

  // Persist active tab selection across refreshes
  useEffect(() => {
    localStorage.setItem('profileActiveTab', activeTab)
  }, [activeTab])

  // If preview is toggled, switch to preview tab
  useEffect(() => {
    if (showPreview) setActiveTab('preview')
  }, [showPreview])

  // Update formData when user data changes
  useEffect(() => {
    if (user && !loadingProfile) {
      console.log('User data received in Profile:', user);
      console.log('User bio:', user.bio);
      console.log('User skills:', user.skills);
      console.log('User skills_category:', user.skills_category);
      console.log('User subskills_category:', user.subskills_category);
      
      setFormData({
        full_name: user.full_name || '',
        bio: user.bio || '',
        skills: user.skills || [],
        location: user.location || { city: '', region: '', country: '', postal_code: '' },
        client_type: 'INDIVIDUAL' as 'INDIVIDUAL' | 'ORGANIZATION',
        company_name: '',
        company_description: '',
        job_preferences: user.job_preferences || [],
        service_interests: [],
        experiences: user.experiences || []
      })
      
      // Initialize skills category and subcategory
      if (user.skills_category) {
        setSelectedCategory(user.skills_category)
      }
      if (user.subskills_category && user.subskills_category.length > 0) {
        setSelectedSubcategory(user.subskills_category[0])
      }
    }
  }, [user, loadingProfile])

  const handleSaveProfile = async () => {
    if (!user) return
    
    console.log('Sending profile update payload:', {
      user_id: user.user_id,
      full_name: formData.full_name,
      bio: formData.bio,
      skills: formData.skills,
      location: formData.location,
      is_available: true,
      portfolio: [],
      skills_category: selectedCategory,
      subskills_category: [selectedSubcategory],
      experiences: formData.experiences
    })
    
    setLoading(true)
    try {
      if (user.role === 3) { // ROLE_FREELANCER
        const response = await updateFreelancerProfile({
          user_id: user.user_id,
          full_name: formData.full_name,
          bio: formData.bio,
          skills: formData.skills,
          location: formData.location,
          is_available: true,
          portfolio: [],
          skills_category: selectedCategory,
          subskills_category: [selectedSubcategory],
          experiences: formData.experiences
        })
        
        console.log('Received profile update response:', response)
        
        // Refresh full profile data after update to ensure sync
        await refreshProfile()
        toast.success("Profile updated successfully!")
        setShowPreview(true)
      } else if (user.role === 2) { // ROLE_CLIENT
        const response = await updateClientProfile({
          user_id: user.user_id,
          client_type: formData.client_type,
          company_name: formData.company_name,
          company_description: formData.company_description,
          job_preferences: formData.job_preferences,
          service_interests: formData.service_interests
        })
        setUser(response.user)
        toast.success("Client profile updated successfully!")
        setShowPreview(true) // Show preview after successful update
      }
      setIsEditing(false)
    } catch (error) {
      toast.error("Failed to update profile. Please try again.")
      console.error('Profile update error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loadingProfile) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading profile data...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Profile Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your account and professional information</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className={`grid w-full ${user?.role === 3 ? 'grid-cols-6' : 'grid-cols-4'}`}>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            {user?.role === 3 && <TabsTrigger value="skills">Skills</TabsTrigger>}
            {user?.role === 3 && <TabsTrigger value="experience">Experience</TabsTrigger>}
            {user?.role === 3 && <TabsTrigger value="portfolio">Portfolio</TabsTrigger>}
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            {/* Profile Header */}
            <Card className="card-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-start gap-6">
                  <div className="relative">
                    <Avatar className="h-24 w-24">
                      <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                        {user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <Button size="sm" className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-kenyan hover:bg-kenyan/90">
                      <Camera className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="flex-1 space-y-4">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">{user?.full_name}</h2>
                      <p className="text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {user?.location ? `${user.location.city}, ${user.location.country}` : 'Location not set'}
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-kenyan text-white">Web Developer</Badge>
                      <Badge variant="outline">5.0 ⭐ (24 reviews)</Badge>
                      <Badge variant="outline">Professional</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Basic Information */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Basic Information
                  {!isEditing ? (
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Update Profile
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                        Cancel
                      </Button>
                      <Button size="sm" onClick={handleSaveProfile} disabled={loading}>
                        <Save className="h-4 w-4 mr-2" />
                        {loading ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </div>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input 
                    id="fullName" 
                    value={formData.full_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={user?.email || ''} 
                    disabled
                    className="bg-muted"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone" 
                    value={user?.msisdn || ''} 
                    disabled
                    className="bg-muted"
                  />
                </div>

                {/* Location Section */}
                <div className="space-y-4">
                  <Label>Location</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input 
                        id="city" 
                        value={formData.location.city}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          location: { ...prev.location, city: e.target.value }
                        }))}
                        placeholder="Enter your city"
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="region">Region/State</Label>
                      <Input 
                        id="region" 
                        value={formData.location.region}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          location: { ...prev.location, region: e.target.value }
                        }))}
                        placeholder="Enter your region/state"
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input 
                        id="country" 
                        value={formData.location.country}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          location: { ...prev.location, country: e.target.value }
                        }))}
                        placeholder="Enter your country"
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="postal_code">Postal Code</Label>
                      <Input 
                        id="postal_code" 
                        value={formData.location.postal_code}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          location: { ...prev.location, postal_code: e.target.value }
                        }))}
                        placeholder="Enter postal code"
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bio">{user?.role === 3 ? 'Professional Bio' : 'Company Description'}</Label>
                  <Textarea 
                    id="bio" 
                    rows={4}
                    value={user?.role === 3 ? formData.bio : formData.company_description}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      [user?.role === 3 ? 'bio' : 'company_description']: e.target.value 
                    }))}
                    placeholder={user?.role === 3 ? "Tell potential clients about your experience and expertise..." : "Describe your company and services..."}
                    disabled={!isEditing}
                  />
                </div>

                {user?.role === 2 && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="clientType">Account Type</Label>
                      <Select 
                        value={formData.client_type}
                        onValueChange={(value: 'INDIVIDUAL' | 'ORGANIZATION') => 
                          setFormData(prev => ({ ...prev, client_type: value }))
                        }
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select account type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="INDIVIDUAL">Individual</SelectItem>
                          <SelectItem value="ORGANIZATION">Organization</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company/Organization Name</Label>
                      <Input 
                        id="companyName" 
                        value={formData.company_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                        placeholder="Enter your company or organization name"
                        disabled={!isEditing}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="serviceInterests">Service Interests</Label>
                      <Select 
                        value={formData.service_interests[0] || ""}
                        onValueChange={(value) => {
                          if (value && !formData.service_interests.includes(value)) {
                            setFormData(prev => ({ 
                              ...prev, 
                              service_interests: [...prev.service_interests, value]
                            }))
                          }
                        }}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select services you're interested in" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="web-development">Web Development</SelectItem>
                          <SelectItem value="mobile-development">Mobile Development</SelectItem>
                          <SelectItem value="content-writing">Content Writing</SelectItem>
                          <SelectItem value="graphic-design">Graphic Design</SelectItem>
                          <SelectItem value="digital-marketing">Digital Marketing</SelectItem>
                        </SelectContent>
                      </Select>
                      {formData.service_interests.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {formData.service_interests.map((interest, index) => (
                            <Badge key={index} variant="outline" className="flex items-center gap-1">
                              {interest.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              {isEditing && (
                                <button
                                  type="button"
                                  onClick={() => setFormData(prev => ({
                                    ...prev,
                                    service_interests: prev.service_interests.filter((_, i) => i !== index)
                                  }))}
                                  className="ml-1 text-muted-foreground hover:text-foreground"
                                >
                                  ×
                                </button>
                              )}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {user?.role === 3 && (
            <TabsContent value="skills" className="space-y-6">
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Skills & Expertise
                    {!isEditing ? (
                      <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Skills
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                          Cancel
                        </Button>
                        <Button size="sm" variant="kenyan" onClick={handleSaveProfile} disabled={loading}>
                          <Save className="h-4 w-4 mr-2" />
                          {loading ? 'Saving...' : 'Save Skills'}
                        </Button>
                      </div>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <Label>Your Skills</Label>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {formData.skills.map((skill, index) => (
                        <Badge key={index} variant="kenyan" className="flex items-center gap-1">
                          {skill}
                          {isEditing && (
                            <button
                              type="button"
                              onClick={() => setFormData(prev => ({
                                ...prev,
                                skills: prev.skills.filter((_, i) => i !== index)
                              }))}
                              className="ml-1 text-white hover:text-gray-200 font-bold text-sm"
                            >
                              ×
                            </button>
                          )}
                        </Badge>
                      ))}
                    </div>
                    
                    {isEditing && (
                      <div className="space-y-4">
                        <div>
                          <Label>Select Category</Label>
                          <Select 
                            value={selectedCategory}
                            onValueChange={(value) => {
                              setSelectedCategory(value)
                              setSelectedSubcategory('')
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Choose a skill category" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.keys(skillCategories).map((category) => (
                                <SelectItem key={category} value={category}>{category}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {selectedCategory && (
                          <div>
                            <Label>Select Subcategory</Label>
                            <Select 
                              value={selectedSubcategory}
                              onValueChange={setSelectedSubcategory}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Choose a subcategory" />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.keys(skillCategories[selectedCategory as keyof typeof skillCategories]).map((subcategory) => (
                                  <SelectItem key={subcategory} value={subcategory}>{subcategory}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        {selectedCategory && selectedSubcategory && (
                          <div>
                            <Label>Add Skills from {selectedSubcategory}</Label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto border rounded-lg p-4 bg-muted/30">
                              {skillCategories[selectedCategory as keyof typeof skillCategories][selectedSubcategory]
                                ?.filter(skill => !formData.skills.includes(skill))
                                .map((skill) => (
                                  <Button
                                    key={skill}
                                    variant="outline"
                                    size="sm"
                                    className="justify-start h-8 text-xs hover:bg-primary/10"
                                    onClick={() => {
                                      setFormData(prev => ({
                                        ...prev,
                                        skills: [...prev.skills, skill]
                                      }))
                                    }}
                                  >
                                    + {skill}
                                  </Button>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                 </CardContent>
               </Card>
            </TabsContent>
          )}

          {user?.role === 3 && (
            <TabsContent value="experience" className="space-y-6">
              <ExperienceManager 
                experiences={user?.experiences || formData.experiences} 
                onUpdate={async (updatedExperiences) => {
                  setFormData(prev => ({ ...prev, experiences: updatedExperiences }))
                  // Refresh profile data to ensure sync after experience changes
                  await refreshProfile()
                }}
              />
            </TabsContent>
          )}

          {user?.role === 3 && (
            <TabsContent value="portfolio" className="space-y-6">
              <Card className="card-shadow">
                 <CardHeader>
                   <CardTitle className="flex items-center justify-between">
                     Portfolio Projects
                     <Button variant="kenyan">Add Project</Button>
                   </CardTitle>
                 </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {[1, 2, 3].map((project) => (
                      <Card key={project} className="border">
                        <CardContent className="p-4">
                          <div className="aspect-video bg-muted rounded-lg mb-3 flex items-center justify-center">
                            <span className="text-muted-foreground">Project Image</span>
                          </div>
                          <h3 className="font-semibold mb-2">E-commerce Platform</h3>
                          <p className="text-sm text-muted-foreground mb-3">Modern e-commerce solution built with React and Node.js</p>
                          <div className="flex items-center justify-between">
                            <Badge variant="outline">Web Development</Badge>
                            <Button variant="ghost" size="sm">
                              <Globe className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                   </div>

                     <div className="flex justify-end gap-2 pt-4 border-t">
                       <Button variant="outline" size="sm">Cancel</Button>
                       <Button size="sm" variant="kenyan">
                         <Save className="h-4 w-4 mr-2" />
                         Save Portfolio
                       </Button>
                     </div>
                 </CardContent>
               </Card>
             </TabsContent>
          )}

          <TabsContent value="preview" className="space-y-6">
            {user && (
              <div className="grid gap-6">
                <div className="flex gap-4 justify-center">
                  <Button 
                    variant={previewType === 'own' ? 'kenyan' : 'outline'}
                    onClick={() => setPreviewType('own')}
                  >
                    Your Profile
                  </Button>
                  {user.role === 3 && (
                    <Button 
                      variant={previewType === 'client' ? 'kenyan' : 'outline'}
                      onClick={() => setPreviewType('client')}
                    >
                      Client View
                    </Button>
                  )}
                </div>
                
                <ProfilePreview 
                  user={user} 
                  viewType={previewType}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Email Notifications</h3>
                    <p className="text-sm text-muted-foreground">Receive notifications about new tasks and messages</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">SMS Notifications</h3>
                    <p className="text-sm text-muted-foreground">Get SMS alerts for urgent updates</p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Profile Visibility</h3>
                    <p className="text-sm text-muted-foreground">Make your profile visible to potential clients</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="pt-4 border-t">
                  <h3 className="font-medium text-destructive mb-4">Danger Zone</h3>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full">Deactivate Account</Button>
                    <Button variant="destructive" className="w-full">Delete Account</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

      </div>
    </DashboardLayout>
  )
}