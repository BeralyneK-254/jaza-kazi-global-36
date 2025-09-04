import { useState, useEffect, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { StatCard } from "@/components/dashboard/StatCard"
import { WelcomeCard } from "@/components/dashboard/WelcomeCard"
import { ProfileCompletionAlert } from "@/components/dashboard/ProfileCompletionAlert"
import { 
  Wallet, 
  Coins,
  FileText, 
  CheckCircle,
  Clock,
  Send,
  DollarSign,
  Eye,
  Plus
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/AuthContext"
import { projectsApi, Project, ProjectStatus, getStatusName, getSubRoleName, formatDeadline } from "@/lib/api/projects"
import { walletApi, formatCurrency, formatCoins } from "@/lib/api/wallet"
import { BidModal } from "@/components/modals/BidModal"
import { PurchaseCoinsModal } from "@/components/modals/PurchaseCoinsModal"
import { CompanyViewModal } from "@/components/modals/CompanyViewModal"
import { useToast } from "@/components/ui/use-toast"

export default function FreelancerDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [cashBalance, setCashBalance] = useState(0)
  const [coinsBalance, setCoinsBalance] = useState(0)
  const [availableProjects, setAvailableProjects] = useState<Project[]>([])
  const [myProjects, setMyProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [showBidModal, setShowBidModal] = useState(false)
  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const [requiredCoins, setRequiredCoins] = useState(0)
  const [showCompanyModal, setShowCompanyModal] = useState(false)
  const [selectedClientId, setSelectedClientId] = useState<number>(0)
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
      
      // Load wallet balances in parallel for faster loading
      const walletPromises = Promise.all([
        walletApi.getCashBalance(user.user_id).catch(() => ({ balance: 0 })),
        walletApi.getCoinsBalance(user.user_id).catch(() => ({ coins: 0 }))
      ])
      
      // Load projects in parallel with wallet data
      const projectsPromises = Promise.all([
        projectsApi.getDashboardProjects(user.user_id).catch(() => []),
        projectsApi.getFreelancerProjects(user.user_id).catch(() => [])
      ])
      
      // Wait for all data to load
      const [[cashBalanceRes, coinsBalanceRes], [allProjects, freelancerProjects]] = await Promise.all([
        walletPromises,
        projectsPromises
      ])
      
      // Set data with fallbacks
      setCashBalance(cashBalanceRes.balance || 0)
      setCoinsBalance(coinsBalanceRes.coins || 0)
      
      // Filter for open projects only for available projects
      setAvailableProjects(allProjects.filter(p => p.status === ProjectStatus.OPEN))
      setMyProjects(freelancerProjects)
      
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

  const handleApplyToProject = async (project: Project) => {
    // Simple apply without bidding
    if (!user?.user_id) return
    
    try {
      await projectsApi.applyToProject(project.id, user.user_id, "I'm interested in this project")
      toast({
        title: "Success",
        description: "Application submitted successfully",
      })
      loadDashboardData() // Refresh data
    } catch (error) {
      console.error('Failed to apply:', error)
      toast({
        title: "Error",
        description: "Failed to submit application",
        variant: "destructive",
      })
    }
  }

  const handleBidOnProject = (project: Project) => {
    // Check if user has enough coins first
    if (coinsBalance < project.bid_coin_requirement) {
      setRequiredCoins(project.bid_coin_requirement)
      setShowPurchaseModal(true)
      return
    }
    
    setSelectedProject(project)
    setShowBidModal(true)
  }

  const handleViewCompany = (clientId: number) => {
    setSelectedClientId(clientId)
    setShowCompanyModal(true)
  }

  const formatPostedDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return '1 day ago'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
  }

  const handleMarkComplete = async (projectId: number) => {
    if (!user?.user_id) return
    
    try {
      await projectsApi.markProjectComplete(projectId, user.user_id)
      toast({
        title: "Success",
        description: "Project marked as complete",
      })
      loadDashboardData() // Refresh data
    } catch (error) {
      console.error('Failed to mark complete:', error)
      toast({
        title: "Error",
        description: "Failed to mark project as complete",
        variant: "destructive",
      })
    }
  }

  const handlePurchaseCoins = async () => {
    if (!user?.user_id) return
    
    try {
      // Purchase 10 coins for 100 KES as an example
      await walletApi.purchaseCoins({
        user_id: user.user_id,
        amount: 100,
        payment_method: 'cash'
      })
      
      toast({
        title: "Success",
        description: "Coins purchased successfully",
      })
      
      loadDashboardData() // Refresh data
    } catch (error) {
      console.error('Failed to purchase coins:', error)
      toast({
        title: "Error",
        description: "Failed to purchase coins",
        variant: "destructive",
      })
    }
  }

  // Memoize computed stats for better performance
  const dashboardStats = useMemo(() => ({
    activeProjects: myProjects.filter(p => p.status === ProjectStatus.IN_PROGRESS).length,
    completedProjects: myProjects.filter(p => p.status === ProjectStatus.COMPLETED).length
  }), [myProjects])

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
            subtitle="Available for withdrawal"
            icon={Wallet}
            variant="success"
          />
          <StatCard
            title="BidCoins Balance"
            value={formatCoins(coinsBalance)}
            subtitle="For bidding on projects"
            icon={Coins}
            variant="warning"
          />
          <StatCard
            title="Active Projects"
            value={dashboardStats.activeProjects.toString()}
            subtitle="Currently working on"
            icon={FileText}
            variant="default"
          />
          <StatCard
            title="Completed Projects"
            value={dashboardStats.completedProjects.toString()}
            subtitle="This quarter"
            icon={CheckCircle}
            variant="success"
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
              <Button 
                variant="kenyan" 
                className="p-6 h-auto flex-col gap-2"
                onClick={() => navigate('/find-tasks')}
              >
                <Eye className="h-6 w-6" />
                Browse Projects
              </Button>
              <Button variant="outline" className="p-6 h-auto flex-col gap-2" asChild>
                <a href="/my-projects">
                  <FileText className="h-6 w-6" />
                  My Projects
                </a>
              </Button>
              <Button 
                variant="outline" 
                className="p-6 h-auto flex-col gap-2"
                onClick={handlePurchaseCoins}
              >
                <Coins className="h-6 w-6" />
                Buy Coins
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            {/* Available Projects */}
            <Card className="card-shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Available Projects</CardTitle>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate('/find-tasks')}
                >
                  View All
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {availableProjects.slice(0, 3).map((project) => (
                    <div key={project.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium">{project.title}</h4>
                        <Badge variant="outline">{getSubRoleName(project.subrole_required)}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {project.description.substring(0, 100)}...
                      </p>
                      
                      {/* Client and Posted Date Info */}
                      <div className="flex justify-between items-center text-xs text-muted-foreground mb-2">
                        <button 
                          onClick={() => handleViewCompany(project.client_id)}
                          className="hover:text-primary transition-colors underline"
                        >
                          Client ID: {project.client_id} (View Company)
                        </button>
                        <span>Posted {formatPostedDate(project.created_at)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center text-sm mb-3">
                        <span className="text-success font-medium">KES {project.minimum_budget.toLocaleString()}-{project.maximum_budget.toLocaleString()}</span>
                        <span className="text-muted-foreground">Due: {formatDeadline(project.deadline)}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleApplyToProject(project)}
                        >
                          <Send className="h-4 w-4 mr-1" />
                          Apply
                        </Button>
                        {project.bid_coin_requirement > 0 && (
                          <Button 
                            size="sm" 
                            variant="kenyan"
                            onClick={() => handleBidOnProject(project)}
                          >
                            <Coins className="h-4 w-4 mr-1" />
                            Bid ({project.bid_coin_requirement} coins)
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* My Projects */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>My Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myProjects.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">No projects assigned yet</p>
                  ) : (
                    myProjects.map((project) => (
                      <div key={project.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium">{project.title}</h4>
                          <Badge variant={project.status === ProjectStatus.IN_PROGRESS ? "default" : "secondary"}>
                            {getStatusName(project.status)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {project.description.substring(0, 100)}...
                        </p>
                        <div className="flex justify-between items-center">
                          <span className="text-success font-medium">KES {project.minimum_budget.toLocaleString()}-{project.maximum_budget.toLocaleString()}</span>
                          {project.status === ProjectStatus.IN_PROGRESS && (
                            <Button 
                              size="sm" 
                              variant="kenyan"
                              onClick={() => handleMarkComplete(project.id)}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Mark Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - 1/3 width */} 
          <div className="space-y-6">
            {/* Wallet Overview */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Wallet Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Wallet Balance</span>
                      <span className="font-medium text-success">{formatCurrency(cashBalance)}</span>
                    </div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">BidCoins Balance</span>
                      <span className="font-medium text-warning">{formatCoins(coinsBalance)}</span>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    asChild
                  >
                    <a href="/wallet">
                      <DollarSign className="h-4 w-4 mr-1" />
                      Manage Wallet
                    </a>
                  </Button>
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
                    <span className="text-muted-foreground">Applied to "Website Development"</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-muted-foreground">Bid submitted on "Mobile App Design"</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-2 h-2 bg-warning rounded-full"></div>
                    <span className="text-muted-foreground">Project "Content Writing" completed</span>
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
                    <span className="text-sm text-muted-foreground">Applications</span>
                    <span className="font-medium">12</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Bids Submitted</span>
                    <span className="font-medium">8</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Projects Won</span>
                    <span className="font-medium">3</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Earnings</span>
                    <span className="font-medium text-success">{formatCurrency(cashBalance)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Bid Modal */}
      {selectedProject && (
        <BidModal
          isOpen={showBidModal}
          onClose={() => setShowBidModal(false)}
          project={selectedProject}
          onBidSubmitted={loadDashboardData}
        />
      )}

      {/* Purchase Coins Modal */}
      <PurchaseCoinsModal
        isOpen={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
        requiredCoins={requiredCoins}
        onPurchaseComplete={loadDashboardData}
      />

      {/* Company View Modal */}
      <CompanyViewModal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        clientId={selectedClientId}
      />
    </DashboardLayout>
  )
}