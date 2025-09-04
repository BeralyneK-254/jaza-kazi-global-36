import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Send, Search, MoreVertical } from "lucide-react"

const conversations = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "Client",
    lastMessage: "Thanks for the excellent work on the blog posts!",
    time: "2 min ago",
    unread: 2,
    avatar: "SJ"
  },
  {
    id: 2,
    name: "TechCorp Ltd",
    role: "Client", 
    lastMessage: "When can we schedule the next milestone review?",
    time: "1 hour ago",
    unread: 0,
    avatar: "TC"
  },
  {
    id: 3,
    name: "Digital Agency",
    role: "Client",
    lastMessage: "The website mockups look fantastic!",
    time: "3 hours ago", 
    unread: 1,
    avatar: "DA"
  }
]

export default function Messages() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Messages</h1>
          <p className="text-muted-foreground mt-2">Communicate with your clients and collaborators</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Conversations List */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Conversations</CardTitle>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search conversations..." className="pl-10" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-0">
                {conversations.map((conversation) => (
                  <div key={conversation.id} className="flex items-center gap-3 p-4 hover:bg-muted/50 cursor-pointer border-b last:border-b-0">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {conversation.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground truncate">{conversation.name}</p>
                        <Badge variant="outline" className="text-xs">{conversation.role}</Badge>
                        {conversation.unread > 0 && (
                          <Badge className="bg-primary text-primary-foreground text-xs ml-auto">{conversation.unread}</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{conversation.lastMessage}</p>
                      <p className="text-xs text-muted-foreground">{conversation.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Chat Area */}
          <Card className="lg:col-span-2 flex flex-col">
            <CardHeader className="border-b">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary text-primary-foreground">SJ</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-foreground">Sarah Johnson</h3>
                  <p className="text-sm text-muted-foreground">Client • Online</p>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-4">
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg p-3 max-w-xs">
                    <p className="text-sm">Hi! I'm looking for someone to write 5 blog posts about digital marketing. Are you available?</p>
                    <p className="text-xs text-muted-foreground mt-1">10:30 AM</p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <div className="bg-primary text-primary-foreground rounded-lg p-3 max-w-xs">
                    <p className="text-sm">Hello Sarah! Yes, I'd be happy to help with your blog posts. I have experience in digital marketing content.</p>
                    <p className="text-xs text-primary-foreground/70 mt-1">10:32 AM</p>
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-muted rounded-lg p-3 max-w-xs">
                    <p className="text-sm">Perfect! The deadline is next week. Can you send me some samples of your previous work?</p>
                    <p className="text-xs text-muted-foreground mt-1">10:35 AM</p>
                  </div>
                </div>
              </div>
            </CardContent>

            <div className="border-t p-4">
              <div className="flex items-center gap-2">
                <Input placeholder="Type your message..." className="flex-1" />
                <Button size="sm" variant="kenyan">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}