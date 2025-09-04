import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, DollarSign, User } from "lucide-react"

const allTasks = [
  {
    id: "TSK001",
    title: "Write 5 Blog Posts on Digital Marketing",
    client: "TechCorp Ltd",
    budget: "KES 15,000",
    deadline: "3 days",
    category: "Writing",
    difficulty: "Intermediate",
    roles: ["writer"]
  },
  {
    id: "TSK002", 
    title: "Develop E-commerce Website",
    client: "Retail Solutions",
    budget: "KES 85,000",
    deadline: "2 weeks",
    category: "Web Development",
    difficulty: "Advanced",
    roles: ["web-developer", "software-developer"]
  },
  {
    id: "TSK003",
    title: "Create Mobile App UI/UX Design",
    client: "StartupX",
    budget: "KES 35,000", 
    deadline: "1 week",
    category: "Design",
    difficulty: "Intermediate",
    roles: ["web-developer", "software-developer"]
  },
  {
    id: "TSK004",
    title: "Content Writing for Website",
    client: "Local Business",
    budget: "KES 8,000",
    deadline: "5 days",
    category: "Writing",
    difficulty: "Beginner",
    roles: ["writer"]
  },
  {
    id: "TSK005",
    title: "Build REST API with Node.js",
    client: "Tech Startup",
    budget: "KES 45,000",
    deadline: "10 days",
    category: "Software Development",
    difficulty: "Advanced",
    roles: ["software-developer"]
  },
  {
    id: "TSK006",
    title: "WordPress Website Development",
    client: "NGO Organization",
    budget: "KES 25,000",
    deadline: "1 week",
    category: "Web Development", 
    difficulty: "Intermediate",
    roles: ["web-developer"]
  }
]

const categoryColors = {
  "Writing": "bg-blue-100 text-blue-800",
  "Web Development": "bg-green-100 text-green-800", 
  "Design": "bg-purple-100 text-purple-800",
  "Software Development": "bg-orange-100 text-orange-800"
}

interface TasksListProps {
  userRole?: string
}

export function TasksList({ userRole = "web-developer" }: TasksListProps) {
  // Filter tasks based on user role
  const filteredTasks = allTasks.filter(task => 
    task.roles.includes(userRole)
  ).slice(0, 3) // Show only first 3 tasks

  return (
    <Card className="card-shadow">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">
          Available Tasks
          {userRole && (
            <span className="text-sm font-normal text-muted-foreground ml-2">
              for {userRole === "web-developer" ? "Web Developer" : 
                   userRole === "software-developer" ? "Software Developer" : 
                   "Writer"}
            </span>
          )}
        </CardTitle>
        <Button variant="outline" size="sm">
          View All
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {filteredTasks.map((task) => (
          <div key={task.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-smooth">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="font-medium text-foreground">{task.title}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {task.client}
                  </p>
                </div>
                <Badge className={categoryColors[task.category as keyof typeof categoryColors]}>
                  {task.category}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    {task.budget}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {task.deadline}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {task.difficulty}
                  </Badge>
                </div>
                <Button variant="kenyan" size="sm">
                  Place Bid
                </Button>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}