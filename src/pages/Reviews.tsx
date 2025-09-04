import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Star, ThumbsUp, MessageCircle, Calendar } from "lucide-react"

const reviews = [
  {
    id: 1,
    client: "Sarah Johnson",
    project: "Digital Marketing Blog Posts",
    rating: 5,
    review: "Excellent work! John delivered high-quality blog posts that exceeded our expectations. Professional communication and timely delivery.",
    date: "2 days ago",
    avatar: "SJ",
    verified: true
  },
  {
    id: 2,
    client: "TechCorp Ltd", 
    project: "E-commerce Website Development",
    rating: 5,
    review: "Outstanding developer! Built a beautiful and functional e-commerce site. Great attention to detail and responsive design.",
    date: "1 week ago",
    avatar: "TC",
    verified: true
  },
  {
    id: 3,
    client: "Digital Agency",
    project: "Mobile App UI/UX Design",
    rating: 4,
    review: "Very creative designer with good technical skills. The app design was modern and user-friendly. Minor revisions needed but overall great work.",
    date: "2 weeks ago", 
    avatar: "DA",
    verified: true
  },
  {
    id: 4,
    client: "StartupX",
    project: "Content Writing Package",
    rating: 5,
    review: "Amazing writer! Created compelling content that really resonated with our target audience. Will definitely work with again.",
    date: "3 weeks ago",
    avatar: "SX", 
    verified: false
  }
]

export default function Reviews() {
  const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
  const totalReviews = reviews.length
  const fiveStarCount = reviews.filter(r => r.rating === 5).length
  const fourStarCount = reviews.filter(r => r.rating === 4).length

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reviews & Ratings</h1>
          <p className="text-muted-foreground mt-2">Client feedback and testimonials</p>
        </div>

        {/* Rating Summary */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-kenyan mb-2">{averageRating.toFixed(1)}</div>
              <div className="flex justify-center mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`h-5 w-5 ${star <= averageRating ? 'text-yellow-400 fill-current' : 'text-muted-foreground'}`} 
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">Average Rating</p>
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-foreground mb-2">{totalReviews}</div>
              <div className="flex justify-center mb-2">
                <MessageCircle className="h-5 w-5 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">Total Reviews</p>
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-foreground mb-2">{fiveStarCount}</div>
              <div className="flex justify-center mb-2">
                <ThumbsUp className="h-5 w-5 text-green-500" />
              </div>
              <p className="text-sm text-muted-foreground">5-Star Reviews</p>
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-foreground mb-2">100%</div>
              <div className="flex justify-center mb-2">
                <Star className="h-5 w-5 text-yellow-400 fill-current" />
              </div>
              <p className="text-sm text-muted-foreground">Satisfaction Rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Reviews List */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Client Reviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="border-b border-border last:border-b-0 pb-6 last:pb-0">
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {review.avatar}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">{review.client}</h3>
                          {review.verified && (
                            <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                              Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{review.project}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              className={`h-4 w-4 ${star <= review.rating ? 'text-yellow-400 fill-current' : 'text-muted-foreground'}`} 
                            />
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {review.date}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-foreground leading-relaxed">{review.review}</p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="card-shadow bg-gradient-to-r from-primary/5 to-kenyan/5">
          <CardContent className="p-6 text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">Want more reviews?</h3>
            <p className="text-muted-foreground mb-4">Complete more projects and deliver excellent work to get amazing reviews from clients!</p>
            <Button className="bg-kenyan hover:bg-kenyan/90">Find New Tasks</Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}