import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Users, Globe, TrendingUp, PenTool, Code, Laptop, Star, CheckCircle } from "lucide-react"
import { Link } from "react-router-dom"
import { LoginModal } from "@/components/auth/LoginModal"
import kenyaHeroPattern from "@/assets/kenya-hero-pattern.jpg"

const userRoles = [
  {
    icon: PenTool,
    title: "Writer",
    description: "Content creation, blog posts, copywriting",
    color: "bg-blue-100 text-blue-700"
  },
  {
    icon: Code,
    title: "Web Developer", 
    description: "Frontend, backend, full-stack development",
    color: "bg-green-100 text-green-700"
  },
  {
    icon: Laptop,
    title: "Software Developer",
    description: "Mobile apps, desktop software, APIs",
    color: "bg-purple-100 text-purple-700"
  }
]

const features = [
  {
    icon: Users,
    title: "Connect Locally & Globally",
    description: "Link Kenyan talent with local businesses and international clients"
  },
  {
    icon: Globe,
    title: "Seamless Payments",
    description: "M-Pesa integration and secure international payment processing"
  },
  {
    icon: TrendingUp,
    title: "Grow Your Career",
    description: "Build your reputation, expand skills, and increase earnings"
  },
  {
    icon: Star,
    title: "Quality Assurance",
    description: "Verified profiles, rated projects, and trusted transactions"
  }
]

const stats = [
  { label: "Active Freelancers", value: "2,500+" },
  { label: "Completed Projects", value: "15,000+" },
  { label: "Client Satisfaction", value: "98%" },
  { label: "Countries Served", value: "25+" }
]

const testimonials = [
  {
    name: "Grace Wanjiku",
    role: "Content Writer",
    content: "RemoKenya helped me connect with international clients and triple my income within 6 months!",
    rating: 5
  },
  {
    name: "David Kiprotich", 
    role: "Web Developer",
    content: "The platform is user-friendly and payments are always on time. Highly recommended!",
    rating: 5
  },
  {
    name: "Sarah Mutindi",
    role: "Software Developer",
    content: "Great projects, professional clients, and excellent support team. Love working here!",
    rating: 5
  }
]

export default function Index() {
  const [showLoginModal, setShowLoginModal] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      <div className="relative">
        {/* Navigation */}
        <nav className="absolute top-0 left-0 right-0 z-10 bg-transparent">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <button 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
                  <span className="text-white font-bold text-sm">R.K</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">RemoKenya</h1>
                  <p className="text-xs text-white/80">Linking Kenya to the World</p>
                </div>
              </button>
              
              <div className="flex items-center gap-4">
                <Button 
                  variant="kenyan"
                  onClick={() => setShowLoginModal(true)}
                >
                  Login
                </Button>
                <Button 
                  variant="kenyan"
                  onClick={() => setShowLoginModal(true)}
                >
                  Get Started
                </Button>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section 
          className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary/90 to-secondary/80"
          style={{
            backgroundImage: `url(${kenyaHeroPattern})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundBlendMode: 'overlay'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/70 to-secondary/70"></div>
          
          <div className="relative z-10 container mx-auto px-6 text-center text-white">
            <Badge className="mb-6 bg-white/20 text-white border-white/30">
              🇰🇪 Proudly Kenyan, Globally Connected
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Linking <span className="gradient-hero bg-clip-text text-transparent">Kenya</span> to the World
            </h1>
            
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed opacity-90">
              Connect with talented Kenyan freelancers or find exciting projects. Join the largest remote work platform in East Africa.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button 
                variant="kenyan"
                size="lg" 
                className="px-8 py-4 text-lg"
                onClick={() => setShowLoginModal(true)}
              >
                Join as Freelancer
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                variant="kenyan"
                size="lg" 
                className="px-8 py-4 text-lg"
                onClick={() => setShowLoginModal(true)}
              >
                Post a Job
              </Button>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold mb-1">{stat.value}</div>
                  <div className="text-sm opacity-80">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <main className="relative bg-background">
          {/* User Roles Section */}
          <section className="py-20 bg-muted/30">
            <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Choose Your Path
                </h2>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  Join thousands of skilled professionals across different fields
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {userRoles.map((role, index) => {
                  const Icon = role.icon
                  return (
                    <Card key={index} className="card-shadow hover:card-elevated transition-smooth cursor-pointer group">
                      <CardContent className="p-8 text-center">
                        <div className={`w-16 h-16 rounded-xl ${role.color} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform`}>
                          <Icon className="h-8 w-8" />
                        </div>
                        <h3 className="text-xl font-semibold text-foreground mb-3">{role.title}</h3>
                        <p className="text-muted-foreground mb-6">{role.description}</p>
                        <Button variant="outline" className="group-hover:bg-primary group-hover:text-primary-foreground">
                          Learn More
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-20">
            <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Why Choose RemoKenya?
                </h2>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  Built for Kenyan professionals with global opportunities in mind
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {features.map((feature, index) => {
                  const Icon = feature.icon
                  return (
                    <div key={index} className="text-center">
                      <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                        <Icon className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-3">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Testimonials */}
          <section className="py-20 bg-muted/30">
            <div className="container mx-auto px-6">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  Success Stories
                </h2>
                <p className="text-xl text-muted-foreground">
                  Hear from our thriving community of Kenyan freelancers
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {testimonials.map((testimonial, index) => (
                  <Card key={index} className="card-shadow">
                    <CardContent className="p-6">
                      <div className="flex mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                        ))}
                      </div>
                      <p className="text-foreground mb-4 italic">"{testimonial.content}"</p>
                      <div className="border-t pt-4">
                        <p className="font-semibold text-foreground">{testimonial.name}</p>
                        <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-20 bg-gradient-to-r from-primary to-secondary">
            <div className="container mx-auto px-6 text-center text-white">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Ready to Start Your Journey?
              </h2>
              <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
                Join thousands of Kenyan professionals who are already earning from global opportunities
              </p>
              <Button 
                size="lg" 
                className="bg-white text-primary hover:bg-white/90 font-semibold px-8 py-4 text-lg"
                onClick={() => setShowLoginModal(true)}
              >
                Get Started Today
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </section>

          {/* Footer */}
          <footer className="py-12 bg-card border-t">
            <div className="container mx-auto px-6">
              <div className="grid md:grid-cols-4 gap-8">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-lg gradient-hero flex items-center justify-center">
                      <span className="text-white font-bold">R</span>
                    </div>
                    <span className="font-bold text-foreground">RemoKenya</span>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Connecting Kenyan talent with global opportunities since 2024.
                  </p>
                </div>
                
                <div>
                  <h4 className="font-semibold text-foreground mb-4">For Freelancers</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li><Link to="/find-tasks" className="hover:text-foreground">Find Tasks</Link></li>
                    <li><Link to="/profile" className="hover:text-foreground">Build Profile</Link></li>
                    <li><Link to="/wallet" className="hover:text-foreground">Manage Earnings</Link></li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-foreground mb-4">For Clients</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li><a href="#" className="hover:text-foreground">Post Projects</a></li>
                    <li><a href="#" className="hover:text-foreground">Find Talent</a></li>
                    <li><a href="#" className="hover:text-foreground">Project Management</a></li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-foreground mb-4">Support</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li><Link to="/support" className="hover:text-foreground">Help Center</Link></li>
                    <li><a href="#" className="hover:text-foreground">Contact Us</a></li>
                    <li><a href="#" className="hover:text-foreground">Community</a></li>
                  </ul>
                </div>
              </div>
              
              <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
                <p>&copy; 2024 RemoKenya. All rights reserved. Made with ❤️ in Kenya.</p>
              </div>
            </div>
          </footer>
        </main>

        <LoginModal open={showLoginModal} onOpenChange={setShowLoginModal} />
      </div>
    </div>
  )
}
