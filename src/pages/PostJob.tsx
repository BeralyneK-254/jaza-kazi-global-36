import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { 
  Plus, 
  Save, 
  Eye, 
  Calendar, 
  DollarSign, 
  Users, 
  FileText,
  X,
  Upload,
  Star,
  Clock
} from "lucide-react"
import { useState, useCallback, useMemo } from "react"
import { Switch } from "@/components/ui/switch"
import { projectsApi, SubRole } from "@/lib/api/projects"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"

const skillCategories = {
  webDevelopment: ["JavaScript", "TypeScript", "React", "Angular", "Vue.js", "HTML/CSS", "Node.js", "Django", "Flask", "Laravel"],
  mobileDevelopment: ["Android SDK", "iOS (Swift/UIKit)", "Flutter", "React Native", "Kotlin", "Swift"],
  softwareDevelopment: ["Python", "Java", "C#", "C++", "Go", "Rust", "PHP", "Ruby"],
  devops: ["Docker", "Kubernetes", "Jenkins", "AWS", "Azure", "Google Cloud Platform", "Terraform"],
  dataScience: ["TensorFlow", "PyTorch", "Pandas", "NumPy", "Scikit-learn", "R"],
  cybersecurity: ["Ethical Hacking", "Penetration Testing", "Firewall Management", "Cryptography"],
  database: ["MySQL", "PostgreSQL", "MongoDB", "Oracle", "SQLite"],
  gameDevelopment: ["Unity", "Unreal Engine", "Blender", "OpenGL"],
  iot: ["Arduino", "Raspberry Pi", "Microcontrollers", "IoT Protocols (MQTT, CoAP)"],
  blockchain: ["Solidity", "Ethereum", "Hyperledger", "Truffle"],
  networking: ["Cisco Networking", "VPN Configuration", "LAN/WAN Management"],
  design: ["Figma", "Adobe XD", "Sketch", "Photoshop", "UI/UX Design"],
  testing: ["Selenium", "JUnit", "Postman", "LoadRunner"],
  writing: ["Content Writing", "Technical Writing", "Copywriting", "API Documentation", "Markdown", "LaTeX"],
  systemAdmin: ["Linux/Unix", "Windows Server", "Active Directory", "Bash Scripting"]
}

const recentJobs = [
  {
    id: "JOB001",
    title: "E-commerce Website Development",
    budget: "45,000 - 65,000",
    bids: 8,
    status: "active",
    posted: "2 days ago"
  },
  {
    id: "JOB002", 
    title: "Content Writing for Tech Blog",
    budget: "15,000 - 25,000",
    bids: 12,
    status: "active",
    posted: "1 week ago"
  },
  {
    id: "JOB003",
    title: "Mobile App UI/UX Design",
    budget: "30,000 - 40,000", 
    bids: 5,
    status: "completed",
    posted: "3 days ago"
  }
]

export default function PostJob() {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [currentCategory, setCurrentCategory] = useState("webDevelopment")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    budgetType: "fixed",
    minBudget: "",
    maxBudget: "",
    deadline: "",
    duration: "",
    experienceLevel: "",
    locationPreference: "",
    requirePortfolio: false,
    verifiedOnly: false,
    bidCoinRequirement: 10
  })

  const addSkill = useCallback((skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) ? prev : [...prev, skill]
    )
  }, [])

  const removeSkill = useCallback((skill: string) => {
    setSelectedSkills(prev => prev.filter(s => s !== skill))
  }, [])

  const handleInputChange = useCallback((field: string, value: string | boolean | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }, [])

  const getCategorySubRole = useCallback((category: string): SubRole => {
    switch (category) {
      case "webDevelopment": return SubRole.DEVELOPER
      case "mobileDevelopment": return SubRole.DEVELOPER
      case "softwareDevelopment": return SubRole.DEVELOPER
      case "devops": return SubRole.DEVELOPER
      case "dataScience": return SubRole.DEVELOPER
      case "cybersecurity": return SubRole.DEVELOPER
      case "database": return SubRole.DEVELOPER
      case "gameDevelopment": return SubRole.DEVELOPER
      case "iot": return SubRole.DEVELOPER
      case "blockchain": return SubRole.DEVELOPER
      case "networking": return SubRole.DEVELOPER
      case "design": return SubRole.GRAPHIC_DESIGNER
      case "testing": return SubRole.DEVELOPER
      case "writing": return SubRole.WEB_CONTENT_WRITER
      case "systemAdmin": return SubRole.DEVELOPER
      default: return SubRole.DEVELOPER
    }
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to post a job",
        variant: "destructive"
      })
      return
    }

    // Validate all required fields
    const requiredFields = [
      { field: formData.title, name: "Job title" },
      { field: formData.description, name: "Job description" },
      { field: formData.minBudget, name: "Minimum budget" },
      { field: formData.maxBudget, name: "Maximum budget" },
      { field: formData.category, name: "Category" },
      { field: formData.duration, name: "Expected duration" },
      { field: formData.experienceLevel, name: "Experience level" }
    ]

    const missingField = requiredFields.find(({ field }) => !field)
    if (missingField) {
      toast({
        title: "Error", 
        description: `${missingField.name} is required`,
        variant: "destructive"
      })
      return
    }

    if (selectedSkills.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one skill",
        variant: "destructive"
      })
      return
    }

    setIsSubmitting(true)
    try {
      // Ensure deadline format is correct - set to end of day if no time specified
      const deadlineDate = formData.deadline 
        ? (formData.deadline.includes('T') ? `${formData.deadline}Z` : `${formData.deadline}T23:59:59Z`)
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // Default 30 days

      const projectData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        client_id: user.user_id,
        minimum_budget: parseInt(formData.minBudget),
        maximum_budget: parseInt(formData.maxBudget),
        deadline: deadlineDate,
        project_type: formData.category,
        budget_type: formData.budgetType,
        subrole_required: getCategorySubRole(formData.category),
        bid_coin_requirement: formData.bidCoinRequirement,
        required_skills: selectedSkills,
        expected_duration: formData.duration,
        experience_level: formData.experienceLevel,
        location_preference: formData.locationPreference || "kenya",
        require_portfolio: formData.requirePortfolio,
        verified_freelancers_only: formData.verifiedOnly,
        attachments: []
      }

      console.log('Submitting project data:', projectData)
      const result = await projectsApi.createProject(projectData)
      
      toast({
        title: "Success!",
        description: result.message
      })

      // Reset form
      setFormData({
        title: "",
        category: "",
        description: "",
        budgetType: "fixed",
        minBudget: "",
        maxBudget: "",
        deadline: "",
        duration: "",
        experienceLevel: "",
        locationPreference: "",
        requirePortfolio: false,
        verifiedOnly: false,
        bidCoinRequirement: 10
      })
      setSelectedSkills([])

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to post job",
        variant: "destructive"
      })
    } finally {
      setIsSubmitting(false)
    }
  }, [user, formData, selectedSkills, toast, getCategorySubRole])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Post a New Job</h1>
            <p className="text-muted-foreground mt-2">Find the perfect freelancer for your project</p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
            <Button variant="outline">
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Job Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="title">Job Title *</Label>
                  <Input 
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    placeholder="e.g., React Developer for E-commerce Website"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="webDevelopment">Web Development</SelectItem>
                      <SelectItem value="mobileDevelopment">Mobile Development</SelectItem>
                      <SelectItem value="softwareDevelopment">Software Development</SelectItem>
                      <SelectItem value="devops">DevOps & Cloud Computing</SelectItem>
                      <SelectItem value="dataScience">Data Science & Machine Learning</SelectItem>
                      <SelectItem value="cybersecurity">Cybersecurity</SelectItem>
                      <SelectItem value="database">Database Management</SelectItem>
                      <SelectItem value="gameDevelopment">Game Development</SelectItem>
                      <SelectItem value="iot">Embedded Systems & IoT</SelectItem>
                      <SelectItem value="blockchain">Blockchain Development</SelectItem>
                      <SelectItem value="networking">Network Engineering</SelectItem>
                      <SelectItem value="design">UI/UX Design</SelectItem>
                      <SelectItem value="testing">Quality Assurance & Testing</SelectItem>
                      <SelectItem value="writing">Technical Writing</SelectItem>
                      <SelectItem value="systemAdmin">IT Support & System Administration</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Job Description *</Label>
                  <Textarea 
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Describe your project in detail. Include requirements, deliverables, and any specific instructions..."
                    className="mt-2 min-h-32"
                  />
                </div>

                <div>
                  <Label>Required Skills *</Label>
                  <div className="mt-2 space-y-4">
                    <Select value={currentCategory} onValueChange={setCurrentCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="webDevelopment">Web Development</SelectItem>
                        <SelectItem value="mobileDevelopment">Mobile Development</SelectItem>
                        <SelectItem value="softwareDevelopment">Software Development</SelectItem>
                        <SelectItem value="devops">DevOps & Cloud Computing</SelectItem>
                        <SelectItem value="dataScience">Data Science & ML</SelectItem>
                        <SelectItem value="cybersecurity">Cybersecurity</SelectItem>
                        <SelectItem value="database">Database Management</SelectItem>
                        <SelectItem value="gameDevelopment">Game Development</SelectItem>
                        <SelectItem value="iot">Embedded Systems & IoT</SelectItem>
                        <SelectItem value="blockchain">Blockchain Development</SelectItem>
                        <SelectItem value="networking">Network Engineering</SelectItem>
                        <SelectItem value="design">UI/UX Design</SelectItem>
                        <SelectItem value="testing">QA & Testing</SelectItem>
                        <SelectItem value="writing">Technical Writing</SelectItem>
                        <SelectItem value="systemAdmin">System Administration</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <div className="flex flex-wrap gap-2">
                      {skillCategories[currentCategory as keyof typeof skillCategories].map((skill) => (
                        <Button
                          key={skill}
                          variant={selectedSkills.includes(skill) ? "default" : "outline"}
                          size="sm"
                          onClick={() => addSkill(skill)}
                          disabled={selectedSkills.includes(skill)}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          {skill}
                        </Button>
                      ))}
                    </div>

                    {selectedSkills.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm">Selected Skills:</Label>
                        <div className="flex flex-wrap gap-2">
                          {selectedSkills.map((skill) => (
                            <Badge key={skill} variant="secondary" className="gap-1">
                              {skill}
                              <X 
                                className="h-3 w-3 cursor-pointer hover:text-destructive" 
                                onClick={() => removeSkill(skill)}
                              />
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Budget and Timeline */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Budget & Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label>Budget Type</Label>
                  <Select value={formData.budgetType} onValueChange={(value) => handleInputChange("budgetType", value)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fixed">Fixed Price</SelectItem>
                      <SelectItem value="hourly">Hourly Rate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="min-budget">Min Budget (KES) *</Label>
                    <Input 
                      id="min-budget"
                      type="number"
                      value={formData.minBudget}
                      onChange={(e) => handleInputChange("minBudget", e.target.value)}
                      placeholder="10,000"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="max-budget">Max Budget (KES) *</Label>
                    <Input 
                      id="max-budget"
                      type="number"
                      value={formData.maxBudget}
                      onChange={(e) => handleInputChange("maxBudget", e.target.value)}
                      placeholder="50,000"
                      className="mt-2"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="deadline">Project Deadline</Label>
                  <Input 
                    id="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => handleInputChange("deadline", e.target.value)}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="duration">Expected Duration *</Label>
                  <Select value={formData.duration} onValueChange={(value) => handleInputChange("duration", value)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-week">Less than 1 week</SelectItem>
                      <SelectItem value="1-4-weeks">1-4 weeks</SelectItem>
                      <SelectItem value="1-3-months">1-3 months</SelectItem>
                      <SelectItem value="3-6-months">3-6 months</SelectItem>
                      <SelectItem value="6-months">More than 6 months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Additional Requirements */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Requirements & Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="experience">Experience Level *</Label>
                  <Select value={formData.experienceLevel} onValueChange={(value) => handleInputChange("experienceLevel", value)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select experience level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entry">Entry Level (0-1 years)</SelectItem>
                      <SelectItem value="intermediate">Intermediate (2-4 years)</SelectItem>
                      <SelectItem value="expert">Expert (5+ years)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="location">Location Preference</Label>
                  <Select value={formData.locationPreference} onValueChange={(value) => handleInputChange("locationPreference", value)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kenya">Kenya Only</SelectItem>
                      <SelectItem value="east-africa">East Africa</SelectItem>
                      <SelectItem value="africa">Africa</SelectItem>
                      <SelectItem value="global">No Preference</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Require Portfolio/Samples</Label>
                    <p className="text-sm text-muted-foreground">Freelancers must submit work samples</p>
                  </div>
                  <Switch 
                    checked={formData.requirePortfolio}
                    onCheckedChange={(checked) => handleInputChange("requirePortfolio", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Verified Freelancers Only</Label>
                    <p className="text-sm text-muted-foreground">Only verified freelancers can apply</p>
                  </div>
                  <Switch 
                    checked={formData.verifiedOnly}
                    onCheckedChange={(checked) => handleInputChange("verifiedOnly", checked)}
                  />
                </div>

                <div>
                  <Label htmlFor="attachments">Attachments</Label>
                  <div className="mt-2 border-2 border-dashed border-border rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Drop files here or <span className="text-primary cursor-pointer">browse</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Max file size: 10MB. Supported: PDF, DOC, JPG, PNG
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col md:flex-row gap-4">
              <Button 
                className="flex-1" 
                size="lg"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                <Plus className="h-5 w-5 mr-2" />
                {isSubmitting ? "Posting..." : "Post Job"}
              </Button>
              <Button variant="outline" className="flex-1" size="lg">
                Save as Draft
              </Button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Tips */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="text-lg">💡 Job Posting Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <Star className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <p>Clear job titles get 3x more applications</p>
                </div>
                <div className="flex items-start gap-2">
                  <Star className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <p>Detailed descriptions reduce project confusion</p>
                </div>
                <div className="flex items-start gap-2">
                  <Star className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <p>Realistic budgets attract quality freelancers</p>
                </div>
                <div className="flex items-start gap-2">
                  <Star className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <p>Include examples or mockups when possible</p>
                </div>
              </CardContent>
            </Card>

            {/* Recent Jobs */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Your Recent Jobs</span>
                  <Button variant="ghost" size="sm">View All</Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentJobs.map((job) => (
                  <div key={job.id} className="border rounded-lg p-3">
                    <h4 className="font-medium text-sm mb-1 line-clamp-1">{job.title}</h4>
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span>KES {job.budget}</span>
                      <Badge 
                        variant={job.status === 'active' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {job.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{job.bids} bids</span>
                      <span className="text-muted-foreground">{job.posted}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="text-lg">💰 Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Job Posting Fee</span>
                  <span className="font-medium">Free</span>
                </div>
                <div className="flex justify-between">
                  <span>Featured Listing</span>
                  <span className="font-medium">KES 500</span>
                </div>
                <div className="flex justify-between">
                  <span>Urgent Priority</span>
                  <span className="font-medium">KES 300</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-medium">
                  <span>Total</span>
                  <span>KES 0</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}