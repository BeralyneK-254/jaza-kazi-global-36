import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Eye, 
  Clock, 
  DollarSign, 
  Star, 
  MessageSquare, 
  Check, 
  X,
  Filter,
  Search,
  ChevronDown
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { projectsApi, Application, ApplicationStatus } from "@/lib/api/projects"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"

export default function ViewBids() {
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const { toast } = useToast()
  const [bids, setBids] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total_bids: 0,
    pending_review: 0,
    shortlisted: 0,
    accepted: 0
  })
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | undefined>()

  const projectId = searchParams.get('projectId')

  useEffect(() => {
    if (!user) return
    
    if (projectId) {
      fetchBids()
    }
  }, [projectId, user, searchQuery, statusFilter])

  const fetchBids = async () => {
    try {
      setLoading(true)
      const result = await projectsApi.getProjectBids(
        parseInt(projectId!),
        searchQuery,
        statusFilter
      )
      
      setBids(result.bids || [])
      setStats({
        total_bids: result.total_bids,
        pending_review: result.pending_review,
        shortlisted: result.shortlisted,
        accepted: result.accepted
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch project bids",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStatusFilter = (value: string) => {
    if (value === 'all-status') {
      setStatusFilter(undefined)
    } else {
      setStatusFilter(parseInt(value) as ApplicationStatus)
    }
  }

  const getStatusText = (status: ApplicationStatus) => {
    switch (status) {
      case ApplicationStatus.PENDING: return 'pending'
      case ApplicationStatus.SHORTLISTED: return 'shortlisted'
      case ApplicationStatus.REVIEWED: return 'reviewed'
      case ApplicationStatus.ACCEPTED: return 'accepted'
      case ApplicationStatus.REJECTED: return 'rejected'
      default: return 'pending'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    return 'Just now'
  }

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
  shortlisted: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
  reviewed: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
  accepted: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
}

  if (!projectId) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Eye className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-2">No Bids Available</h3>
              <p className="text-muted-foreground mb-4">
                Select a project from your dashboard to view its bids, or no projects have received bids yet.
              </p>
              <Button asChild>
                <a href="/client-dashboard">Go to Dashboard</a>
              </Button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-muted-foreground">Loading bids...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Received Bids</h1>
            <p className="text-muted-foreground mt-2">Review and manage proposals from freelancers</p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Select defaultValue="all">
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Projects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="recent">Recent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search by freelancer name..." 
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <Select defaultValue="all-status" onValueChange={handleStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-status">All Status</SelectItem>
                  <SelectItem value={ApplicationStatus.PENDING.toString()}>Pending</SelectItem>
                  <SelectItem value={ApplicationStatus.SHORTLISTED.toString()}>Shortlisted</SelectItem>
                  <SelectItem value={ApplicationStatus.REVIEWED.toString()}>Reviewed</SelectItem>
                  <SelectItem value={ApplicationStatus.ACCEPTED.toString()}>Accepted</SelectItem>
                  <SelectItem value={ApplicationStatus.REJECTED.toString()}>Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="newest">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
                  <SelectItem value="amount-high">Amount (High)</SelectItem>
                  <SelectItem value="amount-low">Amount (Low)</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <Card className="card-shadow">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="text-xl md:text-2xl font-bold text-primary mb-1">{stats.total_bids}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Total Bids</div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="text-xl md:text-2xl font-bold text-warning mb-1">{stats.pending_review}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Pending Review</div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="text-xl md:text-2xl font-bold text-blue-600 mb-1">{stats.shortlisted}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Shortlisted</div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="text-xl md:text-2xl font-bold text-success mb-1">{stats.accepted}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Accepted</div>
            </CardContent>
          </Card>
        </div>

        {/* Bids List */}
        <div className="space-y-4">
          {bids.length === 0 ? (
            <Card className="card-shadow">
              <CardContent className="p-12 text-center">
                <div className="text-muted-foreground">
                  <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No bids yet</h3>
                  <p>No freelancers have bid on this project yet.</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            bids.map((bid) => (
              <Card key={bid.id} className="card-shadow hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Freelancer Info */}
                    <div className="flex items-start gap-4 lg:w-1/3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src="/placeholder.svg" />
                        <AvatarFallback>{bid.freelancer_name?.split(' ').map(n => n[0]).join('') || 'F'}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">{bid.freelancer_name || 'Anonymous'}</h3>
                          {bid.is_verified && (
                            <Badge variant="secondary" className="text-xs">
                              <Check className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span>{bid.rating || 0}</span>
                          <span>•</span>
                          <span>{bid.project_count || 0} projects</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {(bid.skills || []).slice(0, 3).map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {(bid.skills || []).length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{(bid.skills || []).length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bid Details */}
                    <div className="flex-1 lg:w-2/3">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                            {bid.cover_letter || 'No cover letter provided'}
                          </p>
                          
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-4 w-4" />
                               KES {(bid.bid_amount || 0).toLocaleString()}
                            </span>
                            <span>Submitted {formatTimeAgo(bid.created_at)}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Badge className={statusColors[getStatusText(bid.status) as keyof typeof statusColors]}>
                              {getStatusText(bid.status)}
                            </Badge>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-2 md:w-40">
                          <Button size="sm" className="w-full">
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                          <Button variant="outline" size="sm" className="w-full">
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Message
                          </Button>
                          {bid.status === ApplicationStatus.PENDING && (
                            <div className="flex gap-1">
                              <Button variant="default" size="sm" className="flex-1">
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button variant="destructive" size="sm" className="flex-1">
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Load More */}
        <div className="text-center pt-6">
          <Button variant="outline" size="lg">
            <ChevronDown className="h-4 w-4 mr-2" />
            Load More Bids
          </Button>
        </div>
      </div>
    </DashboardLayout>
  )
}