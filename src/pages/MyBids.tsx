import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, DollarSign, Eye, CreditCard } from "lucide-react"

const myBids = [
  {
    id: "BID001",
    taskTitle: "Write 10 SEO Blog Posts",
    client: "Safari Adventures Ltd",
    bidAmount: "KES 22,000",
    status: "pending",
    submittedDate: "2 days ago",
    responseTime: "Usually responds in 1 day"
  },
  {
    id: "BID002",
    taskTitle: "E-commerce Platform Development",
    client: "Craft Kenya Co-op", 
    bidAmount: "KES 115,000",
    status: "shortlisted",
    submittedDate: "5 days ago",
    responseTime: "Usually responds in 2-3 days"
  },
  {
    id: "BID003",
    taskTitle: "Mobile App UI/UX Design",
    client: "StartupX",
    bidAmount: "KES 32,000", 
    status: "rejected",
    submittedDate: "1 week ago",
    responseTime: "Response received"
  }
]

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  shortlisted: "bg-blue-100 text-blue-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800"
}

export default function MyBids() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Bids</h1>
            <p className="text-muted-foreground mt-2">Track your active proposals and their status</p>
          </div>
          <Button variant="kenyan" size="lg" className="px-6">
            <CreditCard className="h-5 w-5 mr-2" />
            Buy Coins
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-warning">8</div>
              <div className="text-sm text-muted-foreground">Pending Bids</div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-success">3</div>
              <div className="text-sm text-muted-foreground">Accepted</div>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-destructive">2</div>
              <div className="text-sm text-muted-foreground">Rejected</div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {myBids.map((bid) => (
            <Card key={bid.id} className="card-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-semibold text-lg text-foreground">{bid.taskTitle}</h3>
                      <p className="text-muted-foreground">Client: {bid.client}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        Bid: {bid.bidAmount}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        Submitted {bid.submittedDate}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{bid.responseTime}</p>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <Badge className={statusColors[bid.status as keyof typeof statusColors]}>
                      {bid.status}
                    </Badge>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}