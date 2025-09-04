import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Search, 
  FileText, 
  Upload, 
  MessageSquare, 
  CreditCard,
  UserCheck
} from "lucide-react"

const quickActions = [
  {
    title: "Find Tasks",
    description: "Browse available projects",
    icon: Search,
    href: "/find-tasks",
    variant: "kenyan" as const
  },
  {
    title: "Submit Work",
    description: "Upload completed project",
    icon: Upload,
    href: "/submit",
    variant: "default" as const
  },
  {
    title: "My Bids",
    description: "Track active proposals",
    icon: FileText,
    href: "/my-bids",
    variant: "default" as const
  },
  {
    title: "Messages",
    description: "Chat with clients",
    icon: MessageSquare,
    href: "/messages",
    variant: "default" as const
  },
  {
    title: "Withdraw",
    description: "Cash out earnings",
    icon: CreditCard,
    href: "/wallet",
    variant: "success" as const
  },
]

export function QuickActions() {
  return (
    <Card className="card-shadow">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {quickActions.map((action) => (
            <Button
              key={action.title}
              variant={action.variant}
              className="h-auto p-4 flex flex-col items-center text-center space-y-2"
              asChild
            >
              <a href={action.href}>
                <action.icon className="h-6 w-6" />
                <div>
                  <div className="font-medium text-sm">{action.title}</div>
                  <div className="text-xs opacity-80">{action.description}</div>
                </div>
              </a>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}