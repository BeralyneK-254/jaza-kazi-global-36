import { useState, useEffect, useMemo, useCallback } from "react"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Clock, DollarSign, User, Search, Filter, Loader2, Building2, Star, Eye, ChevronDown, ChevronUp } from "lucide-react"
import { BidModal } from "@/components/modals/BidModal"
import { CompanyViewModal } from "@/components/modals/CompanyViewModal"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"
import { 
  projectsApi, 
  Project, 
  ProjectStatus, 
  SubRole, 
  getSubRoleName, 
  formatDeadline 
} from "@/lib/api/projects"
import * as authApi from "@/lib/api/auth"

const subRoleColors = {
  [SubRole.TECHNICAL_WRITER]: "bg-blue-100 text-blue-800",
  [SubRole.WEB_CONTENT_WRITER]: "bg-blue-100 text-blue-800",
  [SubRole.COPYWRITER]: "bg-blue-100 text-blue-800",
  [SubRole.GRAPHIC_DESIGNER]: "bg-purple-100 text-purple-800",
  [SubRole.DEVELOPER]: "bg-green-100 text-green-800",
}

export default function FindTasks() {
  const [projects, setProjects] = useState<Project[]>([])
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [budgetFilter, setBudgetFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("recent")
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [bidModalOpen, setBidModalOpen] = useState(false)
  const [clientInfo, setClientInfo] = useState<{[key: number]: any}>({})
  const [companyModalOpen, setCompanyModalOpen] = useState(false)
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null)
  const [expandedProjects, setExpandedProjects] = useState<Set<number>>(new Set())
  
  const { user, isAuthenticated } = useAuth()
  const { toast } = useToast()

  // Fetch projects on component mount
  useEffect(() => {
    fetchProjects()
  }, [])

  // Filter and sort projects when filters change - optimized with useMemo
  const filteredAndSortedProjects = useMemo(() => {
    let filtered = [...projects]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(project =>
        project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Category filter
    if (categoryFilter !== "all") {
      const subroleMap: { [key: string]: SubRole } = {
        "writing": SubRole.TECHNICAL_WRITER,
        "web-content": SubRole.WEB_CONTENT_WRITER,
        "copywriting": SubRole.COPYWRITER,
        "design": SubRole.GRAPHIC_DESIGNER,
        "development": SubRole.DEVELOPER,
      }
      if (subroleMap[categoryFilter]) {
        filtered = filtered.filter(project => project.subrole_required === subroleMap[categoryFilter])
      }
    }

    // Budget filter
    if (budgetFilter !== "all") {
      switch (budgetFilter) {
      case "low":
        filtered = filtered.filter(project => project.maximum_budget < 10000)
        break
      case "medium":
        filtered = filtered.filter(project => project.minimum_budget >= 10000 && project.maximum_budget <= 50000)
        break
      case "high":
        filtered = filtered.filter(project => project.minimum_budget > 50000)
        break
      }
    }

    // Sort projects
    switch (sortBy) {
      case "recent":
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        break
    case "budget-high":
      filtered.sort((a, b) => b.maximum_budget - a.maximum_budget)
      break
    case "budget-low":
      filtered.sort((a, b) => a.minimum_budget - b.minimum_budget)
      break
      case "deadline":
        filtered.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
        break
    }

    return filtered
  }, [projects, searchTerm, categoryFilter, budgetFilter, sortBy])

  // Remove the old useEffect and filterAndSortProjects function
  const fetchProjects = async () => {
    try {
      setLoading(true)
      if (user?.user_id) {
        // Use public projects endpoint and fetch only OPEN projects
        const projectsData = await projectsApi.getProjects(undefined, ProjectStatus.OPEN)
        setProjects(projectsData)
        
        // Batch client info requests to avoid multiple sequential calls
        const uniqueClientIds = [...new Set(projectsData.map(p => p.client_id))]
        const clientInfoPromises = uniqueClientIds.map(async (clientId) => {
          try {
            const clientProfile = await authApi.getClientProfile(clientId)
            return {
              clientId,
              data: {
                name: clientProfile.company?.name || clientProfile.user.full_name,
                type: clientProfile.company?.name ? 'ORGANIZATION' : 'INDIVIDUAL',
                isVerified: clientProfile.user.is_email_verified && clientProfile.user.is_msisdn_verified,
                location: clientProfile.user.location?.country
              }
            }
          } catch (error) {
            console.error(`Failed to fetch client info for ${clientId}:`, error)
            return {
              clientId,
              data: {
                name: `Client ${clientId}`,
                type: 'INDIVIDUAL',
                isVerified: false,
                location: 'Unknown'
              }
            }
          }
        })
        
        // Wait for all client info requests to complete
        const clientResults = await Promise.allSettled(clientInfoPromises)
        const clientInfoMap: {[key: number]: any} = {}
        
        clientResults.forEach((result) => {
          if (result.status === 'fulfilled') {
            const { clientId, data } = result.value
            clientInfoMap[clientId] = data
          }
        })
        
        setClientInfo(clientInfoMap)
      }
    } catch (error) {
      console.error('Error loading projects:', error)
      toast({
        title: "Notice",
        description: "Could not load projects. The backend service may be temporarily unavailable.",
        variant: "default",
      })
      // Set empty array as fallback to prevent app from breaking
      setProjects([])
    } finally {
      setLoading(false)
    }
  }

  const handlePlaceBid = useCallback((project: Project) => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please log in to place a bid on this project.",
        variant: "destructive",
      })
      return
    }

    setSelectedProject(project)
    setBidModalOpen(true)
  }, [isAuthenticated, toast])

  const handleBidSubmitted = useCallback(() => {
    // Refresh projects to get updated bid counts
    fetchProjects()
  }, [fetchProjects])

  const handleViewClientDetails = useCallback((clientId: number) => {
    setSelectedClientId(clientId)
    setCompanyModalOpen(true)
  }, [])

  // Remove unused applyFilters function since we're using useMemo now

  const toggleProjectExpansion = useCallback((projectId: number) => {
    const newExpanded = new Set(expandedProjects)
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId)
    } else {
      newExpanded.add(projectId)
    }
    setExpandedProjects(newExpanded)
  }, [expandedProjects])

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Find Tasks</h1>
          <p className="text-muted-foreground mt-2">Discover new opportunities from clients across Kenya and globally</p>
        </div>

        {/* Filters */}
        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search tasks..." 
                  className="pl-10" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="writing">Technical Writing</SelectItem>
                  <SelectItem value="web-content">Web Content</SelectItem>
                  <SelectItem value="copywriting">Copywriting</SelectItem>
                  <SelectItem value="design">Graphic Design</SelectItem>
                  <SelectItem value="development">Development</SelectItem>
                </SelectContent>
              </Select>
              <Select value={budgetFilter} onValueChange={setBudgetFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Budget Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Budgets</SelectItem>
                  <SelectItem value="low">Under KES 10,000</SelectItem>
                  <SelectItem value="medium">KES 10,000 - 50,000</SelectItem>
                  <SelectItem value="high">Above KES 50,000</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="kenyan" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Apply Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Task Results */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">{filteredAndSortedProjects.length} tasks found</p>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="budget-high">Highest Budget</SelectItem>
                <SelectItem value="budget-low">Lowest Budget</SelectItem>
                <SelectItem value="deadline">Deadline</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredAndSortedProjects.length === 0 ? (
            <Card className="card-shadow">
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No projects found matching your criteria.</p>
              </CardContent>
            </Card>
          ) : (
            filteredAndSortedProjects.map((project) => {
              const isExpanded = expandedProjects.has(project.id)
              return (
                <Card key={project.id} className="card-shadow hover:card-elevated transition-smooth">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <h3 className="text-xl font-semibold text-foreground hover:text-primary cursor-pointer">
                            {project.title}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>Posted {new Date(project.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge className={subRoleColors[project.subrole_required as keyof typeof subRoleColors] || "bg-gray-100 text-gray-800"}>
                            {getSubRoleName(project.subrole_required)}
                          </Badge>
                          {project.bid_coin_requirement > 0 && (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800">
                              {project.bid_coin_requirement} coins required
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Basic Description */}
                      <p className="text-muted-foreground line-clamp-2">{project.description}</p>

                      {/* Budget and Deadline - Always Visible */}
                      <div className="flex items-center gap-6 text-sm">
                        <span className="flex items-center gap-1 font-semibold text-foreground">
                          <DollarSign className="h-4 w-4" />
                          KES {(project.minimum_budget || 0).toLocaleString()}-{(project.maximum_budget || 0).toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {formatDeadline(project.deadline)}
                        </span>
                      </div>

                      {/* Expandable Section */}
                      {isExpanded && (
                        <div className="space-y-4 pt-4 border-t border-border">
                          {/* About the Client */}
                          <div className="space-y-3">
                            <h4 className="text-sm font-semibold text-foreground">About the Client</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1">
                                  {clientInfo[project.client_id]?.isVerified ? (
                                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                  ) : (
                                    <Building2 className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </div>
                                <span className="font-medium">{clientInfo[project.client_id]?.name || 'Client'}</span>
                                <Badge variant="outline" className="text-xs">
                                  {clientInfo[project.client_id]?.type || 'Individual'}
                                </Badge>
                              </div>
                              
                              {clientInfo[project.client_id]?.isVerified && (
                                <div className="text-green-600 text-xs flex items-center gap-1">
                                  <Star className="h-3 w-3" />
                                  Payment method verified
                                </div>
                              )}
                              
                              {clientInfo[project.client_id]?.location && (
                                <div className="text-muted-foreground text-xs">
                                  📍 {clientInfo[project.client_id].location}
                                </div>
                              )}
                              
                              <div className="text-muted-foreground text-xs">
                                Member since {new Date(project.created_at).toLocaleDateString('en-US', { 
                                  year: 'numeric', 
                                  month: 'long', 
                                  day: 'numeric' 
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Skills Required */}
                          {project.required_skills && project.required_skills.length > 0 && (
                            <div className="space-y-2">
                              <h4 className="text-sm font-semibold text-foreground">Skills Required</h4>
                              <div className="flex flex-wrap gap-2">
                                {project.required_skills.map((skill, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Full Description */}
                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-foreground">Project Description</h4>
                            <p className="text-muted-foreground text-sm">{project.description}</p>
                          </div>
                        </div>
                      )}

                      {/* Actions Footer */}
                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => toggleProjectExpansion(project.id)}
                          className="flex items-center gap-1 text-primary hover:text-primary/80"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-4 w-4" />
                              Show Less
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-4 w-4" />
                              Show More
                            </>
                          )}
                        </Button>
                        
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleViewClientDetails(project.client_id)}
                            className="flex items-center gap-1"
                          >
                            <Eye className="h-4 w-4" />
                            View Client
                          </Button>
                          <Button variant="kenyan" size="sm" onClick={() => handlePlaceBid(project)}>
                            Place Bid
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>

        {/* Bid Modal */}
        <BidModal
          isOpen={bidModalOpen}
          onClose={() => setBidModalOpen(false)}
          project={selectedProject}
          onBidSubmitted={handleBidSubmitted}
        />
        
        {/* Company View Modal */}
        <CompanyViewModal
          isOpen={companyModalOpen}
          onClose={() => setCompanyModalOpen(false)}
          clientId={selectedClientId || 0}
        />
      </div>
    </DashboardLayout>
  )
}