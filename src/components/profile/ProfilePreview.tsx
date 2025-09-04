import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MapPin, Star, Calendar, Globe, Building2, Mail, Phone } from "lucide-react"
import { UserDTO } from "@/lib/api/auth"

interface ProfilePreviewProps {
  user: UserDTO
  viewType: 'own' | 'client'
  onClose?: () => void
}

export function ProfilePreview({ user, viewType, onClose }: ProfilePreviewProps) {
  const isFreelancer = user.role === 3
  const isClient = user.role === 2

  if (viewType === 'client' && isFreelancer) {
    // How clients see freelancer profiles when they bid
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">How clients see your profile</h3>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close Preview
            </Button>
          )}
        </div>

        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                  {user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-xl font-bold text-foreground">{user.full_name}</h2>
                  {user.is_email_verified && user.is_msisdn_verified && (
                    <Badge className="bg-green-100 text-green-800">
                      <Star className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
                
                {user.location && (
                  <p className="text-muted-foreground flex items-center gap-1 mb-2">
                    <MapPin className="h-4 w-4" />
                    {user.location.city}, {user.location.country}
                  </p>
                )}
                
                <p className="text-muted-foreground mb-4">{user.bio || 'No bio available'}</p>
                
                {user.skills && user.skills.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold mb-2">Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {user.portfolio && user.portfolio.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Recent Work</h4>
                    <div className="space-y-2">
                      {user.portfolio.slice(0, 3).map((item, index) => (
                        <div key={index} className="p-2 border border-border rounded">
                          <h5 className="font-medium text-sm">{item.title}</h5>
                          <p className="text-xs text-muted-foreground">{item.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Default view - how the user sees their own profile
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Profile Preview</h3>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close Preview
          </Button>
        )}
      </div>

      <Card className="card-shadow">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-foreground">{user.full_name}</h2>
              {user.location && (
                <p className="text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {user.location.city}, {user.location.country}
                </p>
              )}
              <div className="flex items-center gap-2 mt-2">
                <Badge variant={user.account_status === 1 ? "default" : "secondary"}>
                  {user.account_status === 1 ? "Active" : "Pending"}
                </Badge>
                {user.is_email_verified && (
                  <Badge variant="outline" className="text-green-600">
                    <Mail className="h-3 w-3 mr-1" />
                    Email Verified
                  </Badge>
                )}
                {user.is_msisdn_verified && (
                  <Badge variant="outline" className="text-green-600">
                    <Phone className="h-3 w-3 mr-1" />
                    Phone Verified
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {isFreelancer && (
            <>
              {user.bio && (
                <div>
                  <h3 className="font-semibold mb-2">Bio</h3>
                  <p className="text-muted-foreground">{user.bio}</p>
                </div>
              )}

              {user.skills && user.skills.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {user.portfolio && user.portfolio.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Portfolio</h3>
                  <div className="grid gap-4">
                    {user.portfolio.map((item, index) => (
                      <Card key={index} className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium">{item.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                            {item.url && (
                              <a 
                                href={item.url} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-primary text-sm hover:underline mt-2 inline-flex items-center gap-1"
                              >
                                <Globe className="h-3 w-3" />
                                View Project
                              </a>
                            )}
                          </div>
                          {item.created_at && (
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(item.created_at).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {user.experiences && user.experiences.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Experience</h3>
                  <div className="grid gap-4">
                    {user.experiences.map((exp, index) => (
                      <Card key={index} className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium">{exp.title}</h4>
                            <p className="text-sm text-primary font-medium">{exp.organization}</p>
                            <p className="text-sm text-muted-foreground mt-1">{exp.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(exp.start_date).toLocaleDateString()} - {
                                  exp.still_working ? 'Present' : 
                                  exp.end_date ? new Date(exp.end_date).toLocaleDateString() : 'Present'
                                }
                              </span>
                              <span>{exp.years_experience} years</span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {isClient && (
            <>
              {user.company && (
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Company Information
                  </h3>
                  <Card className="p-4">
                    <h4 className="font-medium">{user.company.name}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{user.company.description}</p>
                  </Card>
                </div>
              )}

              {user.job_preferences && user.job_preferences.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Looking for</h3>
                  <div className="flex flex-wrap gap-2">
                    {user.job_preferences.map((preference, index) => (
                      <Badge key={index} variant="outline">
                        {preference}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {!user.is_profile_complete && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800">
                <strong>Profile Incomplete:</strong> Complete your profile to unlock all features and increase your visibility.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}