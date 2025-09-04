import { useState, useEffect, useMemo } from "react"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { StatCard } from "@/components/dashboard/StatCard"
import { WelcomeCard } from "@/components/dashboard/WelcomeCard"
import { ProfileCompletionAlert } from "@/components/dashboard/ProfileCompletionAlert"
import { 
  Wallet, 
  TrendingUp, 
  FileText, 
  CheckCircle,
  Users,
  Star,
  Plus,
  Ban,
  Trash2,
  Eye,
  Clock,
  DollarSign,
  MessageSquare,
  Building2,
  Settings
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/AuthContext"
import { projectsApi, Project, ProjectStatus, getStatusName, getSubRoleName, formatDeadline } from "@/lib/api/projects"
import { walletApi, formatCurrency } from "@/lib/api/wallet"
import { getClientProfile } from "@/lib/api/auth"
import { useToast } from "@/components/ui/use-toast"
import { useNavigate } from "react-router-dom"

export default function ClientDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [cashBalance, setCashBalance] = useState(0)
  const [myProjects, setMyProjects] = useState<Project[]>([])
  const [companyProfile, setCompanyProfile] = useState<{name: string; description: string} | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.user_id) {
      loadDashboardData()
    }
  }, [user])

  const loadDashboardData = async () => {
    if (!user?.user_id) return
    
    try {
      setLoading(true)
      
      // Load data in parallel for better performance
      const [cashBalanceRes, projects, clientProfile] = await Promise.allSettled([
        walletApi.getCashBalance(user.user_id),
        projectsApi.getProjects(user.user_id),
        getClientProfile(user.user_id)
      ])
      
      // Handle cash balance
      if (cashBalanceRes.status === 'fulfilled') {
        setCashBalance(cashBalanceRes.value.balance)
      }
      
      // Handle projects
      if (projects.status === 'fulfilled') {
        setMyProjects(projects.value)
      }
      
      // Handle client profile
      if (clientProfile.status === 'fulfilled') {
        setCompanyProfile(clientProfile.value.company || null)
      }
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDisableProject = async (projectId: number) => {
    if (!user?.user_id) return
    
    try {
      await projectsApi.disableProject(projectId, user.user_id)
      toast({
        title: "Success",
        description: "Project disabled successfully",
      })
      loadDashboardData() // Refresh data
    } catch (error) {
      console.error('Failed to disable project:', error)
      toast({
        title: "Error",
        description: "Failed to disable project",
        variant: "destructive",
      })
    }
  }

  const handleDeleteProject = async (projectId: number) => {
    if (!user?.user_id) return
    
    try {
      await projectsApi.deleteProject(projectId, user.user_id)
      toast({
        title: "Success",
        description: "Project deleted successfully",
      })
      loadDashboardData() // Refresh data
    } catch (error) {
      console.error('Failed to delete project:', error)
      toast({
        title: "Error",
        description: "Failed to delete project",
        variant: "destructive",
      })
    }
  }

  const handleAssignProject = async (projectId: number, freelancerId: number) => {
    try {
      await projectsApi.assignProject(projectId, freelancerId)
      toast({
        title: "Success",
        description: "Project assigned successfully",
      })
      loadDashboardData() // Refresh data
    } catch (error) {
      console.error('Failed to assign project:', error)
      toast({
        title: "Error",
        description: "Failed to assign project",
        variant: "destructive",
      })
    }
  }

  // Memoize computed project stats for better performance
  const projectStats = useMemo(() => {
    const activeProjects = myProjects.filter(p => {
      const status = typeof p.status === 'string' ? p.status : getStatusName(p.status)
      return status === "OPEN" || status === "IN_PROGRESS" || 
             p.status === ProjectStatus.OPEN || p.status === ProjectStatus.IN_PROGRESS
    })
    const completedProjects = myProjects.filter(p => {
      const status = typeof p.status === 'string' ? p.status : getStatusName(p.status)
      return status === "COMPLETED" || status === "APPROVED" || 
             p.status === ProjectStatus.COMPLETED || p.status === ProjectStatus.APPROVED
    })
    return { activeProjects, completedProjects }
  }, [myProjects])

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">Loading...</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Profile Completion Alert */}
        <ProfileCompletionAlert />
        
        {/* Welcome Section */}
        <WelcomeCard />

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <StatCard
            title="Wallet Balance"
            value={formatCurrency(cashBalance)}
            subtitle="Available for projects"
            icon={Wallet}
            variant="success"
          />
          <StatCard
            title="Active Jobs"
            value={projectStats.activeProjects.length.toString()}
            subtitle="Currently posted"
            icon={FileText}
            variant="warning"
          />
          <StatCard
            title="Completed Projects"
            value={projectStats.completedProjects.length.toString()}
            subtitle="This quarter"
            icon={CheckCircle}
            variant="success"
          />
          <StatCard
            title="Total Projects"
            value={myProjects.length.toString()}
            subtitle="All time"
            icon={Star}
            variant="default"
          />
        </div>

        {/* Quick Actions */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button variant="kenyan" className="p-6 h-auto flex-col gap-2" asChild>
                <a href="/post-job">
                  <Plus className="h-6 w-6" />
                  Post New Job
                </a>
              </Button>
              <Button variant="outline" className="p-6 h-auto flex-col gap-2" asChild>
                <a href="/view-bids">
                  <Eye className="h-6 w-6" />
                  View Bids
                </a>
              </Button>
              <Button variant="outline" className="p-6 h-auto flex-col gap-2" asChild>
                <a href="/withdraw-funds">
                  <DollarSign className="h-6 w-6" />
                  Withdraw Funds
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Company Profile Section */}
        {companyProfile && (
          <Card className="card-shadow">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Company Profile
              </CardTitle>
              <Button variant="outline" size="sm" asChild>
                <a href="/profile">
                  <Settings className="h-4 w-4 mr-2" />
                  Edit Profile
                </a>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg">{companyProfile.name}</h3>
                  <p className="text-muted-foreground mt-1">{companyProfile.description}</p>
                </div>
                {user?.job_preferences && user.job_preferences.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Looking for:</h4>
                    <div className="flex flex-wrap gap-2">
                      {user.job_preferences.map((pref, index) => (
                        <Badge key={index} variant="secondary">{pref}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Jobs */}
            <Card className="card-shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>My Projects</CardTitle>
                <Button variant="outline" size="sm" asChild>
                  <a href="/manage-projects">View All</a>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myProjects.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">No projects posted yet</p>
                  ) : (
                    myProjects.slice(0, 3).map((project) => (
                      <div key={project.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium">{project.title}</h4>
                          <div className="flex items-center gap-2">
                            <Badge variant={project.status === ProjectStatus.OPEN ? "default" : "secondary"}>
                              {getStatusName(project.status)}
                            </Badge>
                            <Badge variant="outline">{getSubRoleName(project.subrole_required)}</Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {project.description.substring(0, 100)}...
                        </p>
                        <div className="flex justify-between items-center text-sm mb-3">
                          <span className="text-success font-medium">
                            KES {(project.minimum_budget || 0).toLocaleString()}-{(project.maximum_budget || 0).toLocaleString()}
                          </span>
                          <span className="text-muted-foreground">Due: {formatDeadline(project.deadline)}</span>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => navigate(`/view-bids?projectId=${project.id}`)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Bids
                          </Button>
                          <Button variant="outline" size="sm" asChild>
                            <a href="/messages">
                              <MessageSquare className="h-4 w-4 mr-2" />
                              Message
                            </a>
                          </Button>
                          {project.status === ProjectStatus.OPEN && (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleDisableProject(project.id)}
                              >
                                <Ban className="h-4 w-4 mr-1" />
                                Disable
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => handleDeleteProject(project.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Delete
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Bids */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Recent Bids Received</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium">Grace Wanjiku</h4>
                        <p className="text-sm text-muted-foreground">Website Development Project</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">KES 48,000</p>
                      <p className="text-sm text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium">David Kiprotich</h4>
                        <p className="text-sm text-muted-foreground">Content Writing for Blog</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">KES 18,500</p>
                      <p className="text-sm text-muted-foreground">5 hours ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - 1/3 width */} 
          <div className="space-y-6">
            {/* Ongoing Projects */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Ongoing Projects
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium text-sm mb-1">E-commerce Platform</h4>
                    <p className="text-xs text-muted-foreground mb-2">with John Kamau</p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-warning">In Progress</span>
                      <span>Due: 5 days</span>
                    </div>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium text-sm mb-1">Marketing Content</h4>
                    <p className="text-xs text-muted-foreground mb-2">with Sarah Mutindi</p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-primary">Review</span>
                      <span>Due: 2 days</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Recent Activity */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-success rounded-full"></div>
                    <span className="text-muted-foreground">Project "Website Development" completed</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-muted-foreground">New bid received on "Mobile App Design"</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-warning rounded-full"></div>
                    <span className="text-muted-foreground">Payment of KES 25,000 processed</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-muted-foreground">New job "Content Writing" posted</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>This Month</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Jobs Posted</span>
                    <span className="font-medium">8</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Bids Received</span>
                    <span className="font-medium">127</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Projects Completed</span>
                    <span className="font-medium">6</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Amount Spent</span>
                    <span className="font-medium text-success">KES 180,500</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}