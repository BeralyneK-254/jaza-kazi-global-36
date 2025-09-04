import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { 
  FolderOpen, 
  Clock, 
  DollarSign, 
  User, 
  Calendar,
  MessageSquare,
  FileText,
  CheckCircle,
  AlertCircle,
  Play,
  Pause,
  MoreHorizontal,
  Filter,
  Search,
  Plus,
  TrendingUp,
  Eye
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const projects = [
  {
    id: "PRJ001",
    title: "E-commerce Website Development",
    client: "Safari Adventures Ltd",
    freelancer: {
      name: "Grace Wanjiku",
      avatar: "/placeholder.svg",
      rating: 4.9
    },
    budget: 52000,
    paid: 15600,
    progress: 30,
    status: "in_progress",
    priority: "high",
    startDate: "2024-01-15",
    deadline: "2024-02-28",
    daysRemaining: 18,
    description: "Complete e-commerce platform with payment integration and admin dashboard",
    milestones: [
      { name: "Design Phase", completed: true },
      { name: "Development Setup", completed: true },
      { name: "Frontend Development", completed: false, current: true },
      { name: "Backend Integration", completed: false },
      { name: "Testing & Launch", completed: false }
    ],
    lastUpdate: "2 hours ago",
    messages: 12,
    files: 8
  },
  {
    id: "PRJ002",
    title: "Content Writing for Tech Blog",
    client: "TechKE Media",
    freelancer: {
      name: "David Kiprotich",
      avatar: "/placeholder.svg",
      rating: 4.7
    },
    budget: 18500,
    paid: 18500,
    progress: 100,
    status: "completed",
    priority: "medium",
    startDate: "2024-01-10",
    deadline: "2024-01-25",
    daysRemaining: 0,
    description: "10 SEO-optimized blog posts about Kenyan tech ecosystem",
    milestones: [
      { name: "Content Research", completed: true },
      { name: "Draft Writing", completed: true },
      { name: "SEO Optimization", completed: true },
      { name: "Final Review", completed: true }
    ],
    lastUpdate: "1 day ago",
    messages: 8,
    files: 15
  },
  {
    id: "PRJ003",
    title: "Mobile App UI/UX Design",
    client: "StartupX Kenya",
    freelancer: {
      name: "Sarah Mutindi",
      avatar: "/placeholder.svg",
      rating: 4.8
    },
    budget: 35000,
    paid: 8750,
    progress: 45,
    status: "in_progress",
    priority: "medium",
    startDate: "2024-01-20",
    deadline: "2024-02-15",
    daysRemaining: 12,
    description: "Modern UI/UX design for fintech mobile application",
    milestones: [
      { name: "User Research", completed: true },
      { name: "Wireframing", completed: true },
      { name: "UI Design", completed: false, current: true },
      { name: "Prototyping", completed: false },
      { name: "Final Delivery", completed: false }
    ],
    lastUpdate: "5 hours ago",
    messages: 15,
    files: 12
  },
  {
    id: "PRJ004",
    title: "Digital Marketing Campaign",
    client: "Craft Kenya Co-op",
    freelancer: {
      name: "Mary Achieng",
      avatar: "/placeholder.svg",
      rating: 4.9
    },
    budget: 28000,
    paid: 0,
    progress: 15,
    status: "in_progress",
    priority: "low",
    startDate: "2024-02-01",
    deadline: "2024-03-15",
    daysRemaining: 35,
    description: "Social media marketing and Google Ads campaign for artisan products",
    milestones: [
      { name: "Strategy Planning", completed: true },
      { name: "Creative Development", completed: false, current: true },
      { name: "Campaign Launch", completed: false },
      { name: "Optimization", completed: false },
      { name: "Reporting", completed: false }
    ],
    lastUpdate: "1 day ago",
    messages: 6,
    files: 3
  },
  {
    id: "PRJ005",
    title: "Laravel API Development",
    client: "FinTech Solutions",
    freelancer: {
      name: "John Kamau",
      avatar: "/placeholder.svg",
      rating: 4.6
    },
    budget: 65000,
    paid: 32500,
    progress: 75,
    status: "review",
    priority: "high",
    startDate: "2023-12-15",
    deadline: "2024-02-10",
    daysRemaining: 5,
    description: "RESTful API development for payment processing system",
    milestones: [
      { name: "API Design", completed: true },
      { name: "Core Development", completed: true },
      { name: "Payment Integration", completed: true },
      { name: "Testing", completed: false, current: true },
      { name: "Documentation", completed: false }
    ],
    lastUpdate: "30 minutes ago",
    messages: 24,
    files: 18
  }
]

const statusColors = {
  active: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
  in_progress: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
  review: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
  paused: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
}

const priorityColors = {
  low: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300",
  medium: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
  high: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
}

export default function ManageProjects() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Manage Projects</h1>
            <p className="text-muted-foreground mt-2">Monitor progress and manage your active projects</p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button variant="kenyan" asChild>
              <a href="/post-job">
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </a>
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <Card className="card-shadow">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="text-xl md:text-2xl font-bold text-blue-600 mb-1">5</div>
              <div className="text-xs md:text-sm text-muted-foreground">Active Projects</div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="text-xl md:text-2xl font-bold text-warning mb-1">3</div>
              <div className="text-xs md:text-sm text-muted-foreground">In Progress</div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="text-xl md:text-2xl font-bold text-purple-600 mb-1">1</div>
              <div className="text-xs md:text-sm text-muted-foreground">Under Review</div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-4 md:p-6 text-center">
              <div className="text-xl md:text-2xl font-bold text-success mb-1">12</div>
              <div className="text-xs md:text-sm text-muted-foreground">Completed This Month</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search projects..." className="pl-10" />
                </div>
              </div>
              <Select defaultValue="all-status">
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-status">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="review">Under Review</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="all-priority">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-priority">All Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="newest">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="deadline">Deadline</SelectItem>
                  <SelectItem value="progress">Progress</SelectItem>
                  <SelectItem value="budget">Budget</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Projects List */}
        <div className="space-y-4">
          {projects.map((project) => (
            <Card key={project.id} className="card-shadow hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Project Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-foreground">{project.title}</h3>
                          <Badge className={statusColors[project.status as keyof typeof statusColors]}>
                            {project.status.replace('_', ' ')}
                          </Badge>
                          <Badge className={priorityColors[project.priority as keyof typeof priorityColors]}>
                            {project.priority} priority
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{project.description}</p>
                        
                        {/* Freelancer Info */}
                        <div className="flex items-center gap-3 mb-4">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={project.freelancer.avatar} />
                            <AvatarFallback>
                              {project.freelancer.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="text-sm font-medium">{project.freelancer.name}</div>
                            <div className="text-xs text-muted-foreground">Rating: {project.freelancer.rating}/5</div>
                          </div>
                        </div>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Message Freelancer
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <FileText className="h-4 w-4 mr-2" />
                            View Files
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Pause className="h-4 w-4 mr-2" />
                            Pause Project
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Progress</span>
                        <span className="text-sm text-muted-foreground">{project.progress}% complete</span>
                      </div>
                      <Progress value={project.progress} className="h-2" />
                    </div>

                    {/* Milestones */}
                    <div className="mb-4">
                      <div className="text-sm font-medium mb-2">Milestones</div>
                      <div className="flex items-center gap-2 overflow-x-auto">
                        {project.milestones.map((milestone, index) => (
                          <div 
                            key={index}
                            className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                              milestone.completed 
                                ? 'bg-success/20 text-success' 
                                : milestone.current
                                ? 'bg-warning/20 text-warning'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {milestone.completed ? (
                              <CheckCircle className="h-3 w-3" />
                            ) : milestone.current ? (
                              <Clock className="h-3 w-3" />
                            ) : (
                              <div className="h-3 w-3 rounded-full border border-current" />
                            )}
                            {milestone.name}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Project Stats */}
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                       <span className="flex items-center gap-1">
                         <DollarSign className="h-4 w-4" />
                         KES {project.paid.toLocaleString()} / {project.budget.toLocaleString()}
                       </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {project.daysRemaining > 0 ? `${project.daysRemaining} days left` : 'Completed'}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-4 w-4" />
                        {project.messages} messages
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        {project.files} files
                      </span>
                      <span>Updated {project.lastUpdate}</span>
                    </div>
                  </div>

                  {/* Actions & Quick Info */}
                  <div className="lg:w-64 space-y-4">
                    {/* Quick Actions */}
                    <div className="space-y-2">
                      <Button className="w-full" size="sm">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Message Freelancer
                      </Button>
                      <Button variant="outline" className="w-full" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View Project
                      </Button>
                    </div>

                    {/* Status Card */}
                    <Card>
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Budget</span>
                          <span className="font-medium">KES {project.budget.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Paid</span>
                          <span className="font-medium text-success">KES {project.paid.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Remaining</span>
                          <span className="font-medium">KES {(project.budget - project.paid).toLocaleString()}</span>
                        </div>
                        {project.daysRemaining > 0 && (
                          <div className="flex items-center gap-1 text-sm">
                            {project.daysRemaining <= 7 ? (
                              <AlertCircle className="h-4 w-4 text-red-500" />
                            ) : (
                              <Clock className="h-4 w-4 text-muted-foreground" />
                            )}
                            <span className={project.daysRemaining <= 7 ? 'text-red-500' : 'text-muted-foreground'}>
                              {project.daysRemaining} days remaining
                            </span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center">
          <Button variant="outline" size="lg">
            Load More Projects
          </Button>
        </div>
      </div>
    </DashboardLayout>
  )
}