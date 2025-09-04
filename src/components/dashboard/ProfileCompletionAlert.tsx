import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AlertTriangle, ArrowRight } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"

export function ProfileCompletionAlert() {
  const { user, isProfileComplete } = useAuth()
  const navigate = useNavigate()

  if (!user || isProfileComplete) {
    return null
  }

  const isClient = user.role === 2 // ROLE_CLIENT = 2
  const isFreelancer = user.role === 3 // ROLE_FREELANCER = 3

  // Define missing items based on role
  const missingItems = []
  
  if (isFreelancer) {
    if (!user.skills || user.skills.length === 0) missingItems.push("Skills")
    if (!user.bio) missingItems.push("Bio")
    if (!user.portfolio || user.portfolio.length === 0) missingItems.push("Portfolio")
  } else if (isClient) {
    // For clients, we check job preferences instead of company info here
    // Company info will be managed separately
    if (!user.job_preferences || user.job_preferences.length === 0) missingItems.push("Job Preferences")
  }

  // Don't show if no missing items for this role
  if (missingItems.length === 0) {
    return null
  }

  const handleCompleteProfile = () => {
    navigate('/profile')
  }

  return (
    <Alert className="border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/50 mb-6">
      <AlertTriangle className="h-4 w-4 text-orange-600" />
      <AlertTitle className="text-orange-800 dark:text-orange-200">
        {isFreelancer ? "Complete Your Profile to Start Bidding" : "Complete Your Company Profile"}
      </AlertTitle>
      <AlertDescription className="text-orange-700 dark:text-orange-300 mt-2">
        <p className="mb-3">
          You're missing: <strong>{missingItems.join(", ")}</strong>. 
          {isFreelancer 
            ? "Complete your profile to bid on available projects." 
            : "Complete your company profile to post projects and hire freelancers."
          }
        </p>
        <Button 
          onClick={handleCompleteProfile}
          size="sm" 
          className="bg-orange-600 hover:bg-orange-700 text-white"
        >
          Complete Profile
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </AlertDescription>
    </Alert>
  )
}