import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { useState, useEffect } from "react"
import { Calendar, DollarSign, Clock, MapPin, Eye } from "lucide-react"
import { toast } from "sonner"

// Mock API - Replace with actual API calls based on your backend
const projectsApi = {
  async getProjects(userId: number, role: number) {
    const token = localStorage.getItem('authToken')
    
    if (role === 2) { // Client - Get posted projects
      const response = await fetch(`https://rk-task-service.devsinkenya.com/v1/projects?client_id=${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      if (!response.ok) throw new Error('Failed to fetch projects')
      return response.json()
    } else if (role === 3) { // Freelancer - Get assigned projects  
      const response = await fetch(`https://rk-task-service.devsinkenya.com/v1/freelancers/${userId}/projects`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      if (!response.ok) throw new Error('Failed to fetch projects')
      return response.json()
    }
    
    return { projects: [] }
  }
}

export default function MyProjects() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchProjects()
    }
  }, [user])

  const fetchProjects = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      const response = await projectsApi.getProjects(user.user_id, user.role)
      setProjects(response.projects || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
      toast.error('Failed to load projects')
      setProjects([])
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'open': return 'bg-green-500'
      case 'in_progress': return 'bg-blue-500'
      case 'completed': return 'bg-purple-500'
      case 'approved': return 'bg-green-600'
      case 'cancelled': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const formatStatus = (status: string) => {
    return status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Unknown'
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Projects</h1>
            <p className="text-muted-foreground mt-2">
              {user?.role === 2 ? 'Manage your posted projects' : 'View your assigned projects'}
            </p>
          </div>
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading projects...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Projects</h1>
          <p className="text-muted-foreground mt-2">
            {user?.role === 2 ? 'Manage your posted projects' : 'View your assigned projects'}
          </p>
        </div>

        {projects.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                {user?.role === 2 
                  ? "You haven't posted any projects yet" 
                  : "You haven't been assigned to any projects yet"}
              </p>
              {user?.role === 2 && (
                <Button onClick={() => window.location.href = '/post-job'}>
                  Post Your First Project
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="card-shadow hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-xl">{project.title}</CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(project.deadline).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          KSh {project.minimum_budget?.toLocaleString()} - {project.maximum_budget?.toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <Badge className={`${getStatusColor(project.status)} text-white`}>
                      {formatStatus(project.status)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground line-clamp-2">{project.description}</p>
                  
                  <div className="flex flex-wrap gap-2">
                    {project.required_skills?.slice(0, 3).map((skill: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {project.required_skills?.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{project.required_skills.length - 3} more
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {project.expected_duration || 'Not specified'}
                      </div>
                      {project.bid_coin_requirement && (
                        <div className="flex items-center gap-1">
                          <span className="text-yellow-500">🪙</span>
                          {project.bid_coin_requirement} coins to bid
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2">
                      {user?.role === 2 && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.location.href = `/view-bids/${project.id}`}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Bids
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.location.href = `/projects/${project.id}`}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}