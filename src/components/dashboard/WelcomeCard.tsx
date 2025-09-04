
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, Briefcase, TrendingUp } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useNavigate } from "react-router-dom"

export function WelcomeCard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  
  // Get the user's first name for a more personal greeting
  const firstName = user?.full_name ? user.full_name.split(' ')[0] : 'User'
  
  return (
    <Card className="gradient-hero text-white overflow-hidden relative">
      <CardContent className="p-8">
        <div className="flex items-start justify-between">
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold mb-2">
                Welcome back, {firstName}! 🇰🇪
              </h1>
              <p className="text-white/90 text-lg">
                Ready to connect with global opportunities today?
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                <Star className="h-3 w-3 mr-1" />
                4.8 Rating
              </Badge>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                <Briefcase className="h-3 w-3 mr-1" />
                12 Projects
              </Badge>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                <TrendingUp className="h-3 w-3 mr-1" />
                Top 10% Earner
              </Badge>
            </div>

            <div className="flex gap-3 pt-2">
              {user?.role === 3 && ( // Only show for freelancers (role 3)
                <Button 
                  variant="secondary" 
                  size="sm" 
                  className="bg-white text-primary hover:bg-white/90"
                  onClick={() => navigate('/find-tasks')}
                >
                  Find New Tasks
                </Button>
              )}
            </div>
          </div>
          
          {/* Decorative Kenya flag colors pattern */}
          <div className="absolute -right-8 -top-8 w-32 h-32 opacity-20">
            <div className="w-full h-1/3 bg-green-400"></div>
            <div className="w-full h-1/3 bg-black"></div>
            <div className="w-full h-1/3 bg-red-400"></div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
