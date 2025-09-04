import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Search, 
  Filter, 
  Star, 
  MapPin, 
  DollarSign, 
  MessageSquare, 
  Heart,
  Eye,
  Award,
  Clock,
  CheckCircle,
  Users,
  TrendingUp
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

const freelancers = [
  {
    id: "FL001",
    name: "Grace Wanjiku",
    title: "Full-Stack Developer",
    avatar: "/placeholder.svg",
    rating: 4.9,
    reviewsCount: 47,
    hourlyRate: 1500,
    location: "Nairobi, Kenya",
    description: "Experienced full-stack developer with 5+ years building modern web applications using React, Node.js, and cloud technologies.",
    skills: ["React", "Node.js", "AWS", "MongoDB", "TypeScript"],
    completedProjects: 68,
    responseTime: "within 2 hours",
    availability: "Available now",
    verified: true,
    badges: ["Top Rated", "Rising Talent"],
    portfolio: 4
  },
  {
    id: "FL002", 
    name: "David Kiprotich",
    title: "Content Writer & SEO Specialist",
    avatar: "/placeholder.svg",
    rating: 4.7,
    reviewsCount: 32,
    hourlyRate: 800,
    location: "Eldoret, Kenya",
    description: "Creative content writer specializing in tech, business, and lifestyle content. SEO optimization expert with proven results.",
    skills: ["Content Writing", "SEO", "Copywriting", "WordPress", "Research"],
    completedProjects: 89,
    responseTime: "within 4 hours",
    availability: "Available now",
    verified: true,
    badges: ["Expert Writer"],
    portfolio: 12
  },
  {
    id: "FL003",
    name: "Sarah Mutindi",
    title: "UI/UX Designer",
    avatar: "/placeholder.svg",
    rating: 4.8,
    reviewsCount: 28,
    hourlyRate: 1200,
    location: "Mombasa, Kenya",
    description: "Creative UI/UX designer with passion for creating beautiful, user-friendly interfaces. Specializing in mobile and web design.",
    skills: ["Figma", "UI Design", "UX Research", "Prototyping", "Adobe XD"],
    completedProjects: 45,
    responseTime: "within 1 hour",
    availability: "Available next week",
    verified: false,
    badges: ["Design Expert"],
    portfolio: 8
  },
  {
    id: "FL004",
    name: "John Kamau",
    title: "Laravel Developer",
    avatar: "/placeholder.svg",
    rating: 4.6,
    reviewsCount: 41,
    hourlyRate: 1800,
    location: "Kisumu, Kenya",
    description: "Senior Laravel developer with expertise in building scalable web applications and APIs. 6+ years of experience.",
    skills: ["Laravel", "PHP", "Vue.js", "MySQL", "Redis"],
    completedProjects: 52,
    responseTime: "within 6 hours",
    availability: "Available now",
    verified: true,
    badges: ["Laravel Expert", "Veteran"],
    portfolio: 6
  },
  {
    id: "FL005",
    name: "Mary Achieng",
    title: "Digital Marketing Specialist",
    avatar: "/placeholder.svg",
    rating: 4.9,
    reviewsCount: 35,
    hourlyRate: 1000,
    location: "Nakuru, Kenya",
    description: "Results-driven digital marketer with expertise in social media, PPC, and conversion optimization. Proven ROI improvements.",
    skills: ["Facebook Ads", "Google Ads", "SEO", "Analytics", "Social Media"],
    completedProjects: 73,
    responseTime: "within 3 hours",
    availability: "Available now",
    verified: true,
    badges: ["Marketing Pro", "Top Rated"],
    portfolio: 9
  },
  {
    id: "FL006",
    name: "Peter Ochieng",
    title: "Mobile App Developer",
    avatar: "/placeholder.svg",
    rating: 4.5,
    reviewsCount: 19,
    hourlyRate: 2000,
    location: "Nairobi, Kenya",
    description: "Mobile app developer specializing in React Native and Flutter. Creating cross-platform apps that deliver great user experience.",
    skills: ["React Native", "Flutter", "iOS", "Android", "Firebase"],
    completedProjects: 31,
    responseTime: "within 8 hours",
    availability: "Available in 2 weeks",
    verified: true,
    badges: ["Mobile Expert"],
    portfolio: 5
  }
]

const categories = [
  { name: "All Categories", count: "150+" },
  { name: "Development", count: "45" },
  { name: "Design", count: "32" },
  { name: "Writing", count: "28" },
  { name: "Marketing", count: "25" },
  { name: "Data & Analytics", count: "15" },
  { name: "Video & Animation", count: "12" }
]

export default function HireFreelancers() {
  const [savedFreelancers, setSavedFreelancers] = useState<string[]>([])

  const toggleSave = (freelancerId: string) => {
    setSavedFreelancers(prev => 
      prev.includes(freelancerId) 
        ? prev.filter(id => id !== freelancerId)
        : [...prev, freelancerId]
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Hire Freelancers</h1>
            <p className="text-muted-foreground mt-2">Discover talented professionals for your projects</p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Heart className="h-4 w-4 mr-2" />
              Saved ({savedFreelancers.length})
            </Button>
            <Button variant="kenyan">
              Post a Job
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search */}
            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search freelancers..." className="pl-10" />
                </div>
              </CardContent>
            </Card>

            {/* Categories */}
            <Card className="card-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {categories.map((category) => (
                  <Button
                    key={category.name}
                    variant="ghost"
                    className="w-full justify-between h-auto p-3 text-left"
                  >
                    <span className="text-sm">{category.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {category.count}
                    </Badge>
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Filters */}
            <Card className="card-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Hourly Rate (KES)</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Any rate" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any rate</SelectItem>
                      <SelectItem value="0-500">KES 0 - 500</SelectItem>
                      <SelectItem value="500-1000">KES 500 - 1,000</SelectItem>
                      <SelectItem value="1000-1500">KES 1,000 - 1,500</SelectItem>
                      <SelectItem value="1500+">KES 1,500+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Rating</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Any rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any rating</SelectItem>
                      <SelectItem value="4.5+">4.5+ stars</SelectItem>
                      <SelectItem value="4.0+">4.0+ stars</SelectItem>
                      <SelectItem value="3.5+">3.5+ stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Location</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Any location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any location</SelectItem>
                      <SelectItem value="nairobi">Nairobi</SelectItem>
                      <SelectItem value="mombasa">Mombasa</SelectItem>
                      <SelectItem value="kisumu">Kisumu</SelectItem>
                      <SelectItem value="eldoret">Eldoret</SelectItem>
                      <SelectItem value="nakuru">Nakuru</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Availability</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Any availability" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any availability</SelectItem>
                      <SelectItem value="now">Available now</SelectItem>
                      <SelectItem value="week">Within a week</SelectItem>
                      <SelectItem value="month">Within a month</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button variant="outline" className="w-full">
                  Reset Filters
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="card-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Platform Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Active Freelancers</span>
                  <span className="font-medium">2,847</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Avg. Response Time</span>
                  <span className="font-medium">3 hours</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Success Rate</span>
                  <span className="font-medium text-success">94%</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Sort and View Options */}
            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">
                      Showing <span className="font-medium">147 freelancers</span>
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Select defaultValue="relevance">
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="relevance">Relevance</SelectItem>
                        <SelectItem value="rating">Highest Rated</SelectItem>
                        <SelectItem value="rate-low">Lowest Rate</SelectItem>
                        <SelectItem value="rate-high">Highest Rate</SelectItem>
                        <SelectItem value="recent">Recently Active</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Freelancers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {freelancers.map((freelancer) => (
                <Card key={freelancer.id} className="card-shadow hover:shadow-lg transition-all group">
                  <CardContent className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={freelancer.avatar} />
                          <AvatarFallback>
                            {freelancer.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground">{freelancer.name}</h3>
                            {freelancer.verified && (
                              <CheckCircle className="h-4 w-4 text-success" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{freelancer.title}</p>
                        </div>
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleSave(freelancer.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Heart 
                          className={`h-4 w-4 ${
                            savedFreelancers.includes(freelancer.id) 
                              ? 'fill-red-500 text-red-500' 
                              : 'text-muted-foreground'
                          }`} 
                        />
                      </Button>
                    </div>

                    {/* Rating and Location */}
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{freelancer.rating}</span>
                        <span className="text-sm text-muted-foreground">
                          ({freelancer.reviewsCount} reviews)
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {freelancer.location}
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {freelancer.badges.map((badge) => (
                        <Badge key={badge} variant="secondary" className="text-xs">
                          <Award className="h-3 w-3 mr-1" />
                          {badge}
                        </Badge>
                      ))}
                    </div>

                    {/* Description */}
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {freelancer.description}
                    </p>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-1 mb-4">
                      {freelancer.skills.slice(0, 4).map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {freelancer.skills.length > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{freelancer.skills.length - 4}
                        </Badge>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground mb-1">
                          <DollarSign className="h-3 w-3" />
                          <span>Hourly Rate</span>
                        </div>
                        <div className="font-medium">KES {(freelancer.hourlyRate || 0).toLocaleString()}/hr</div>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground mb-1">
                          <CheckCircle className="h-3 w-3" />
                          <span>Completed</span>
                        </div>
                        <div className="font-medium">{freelancer.completedProjects} projects</div>
                      </div>
                    </div>

                    {/* Availability */}
                    <div className="flex items-center gap-4 mb-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">Responds {freelancer.responseTime}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className={`w-2 h-2 rounded-full ${
                          freelancer.availability === 'Available now' ? 'bg-success' : 'bg-warning'
                        }`}></div>
                        <span className="text-muted-foreground">{freelancer.availability}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button className="flex-1" size="sm">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Contact
                      </Button>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View Profile
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Load More */}
            <div className="text-center">
              <Button variant="outline" size="lg">
                Load More Freelancers
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}