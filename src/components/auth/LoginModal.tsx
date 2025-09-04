import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Lock, PenTool, Code, Laptop, Phone } from "lucide-react"
import { ForgotPasswordModal } from "./ForgotPasswordModal"
import { useAuth } from "@/contexts/AuthContext"
import { loginUser, registerFreelancer, registerClient } from "@/lib/api/auth"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"

interface LoginModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const userRoles = [
  // Freelancer roles
  {
    id: "writer",
    title: "Writer",
    icon: PenTool,
    description: "Content writing, blog posts, editing",
    color: "bg-blue-100 text-blue-700 border-blue-200",
    type: "freelancer"
  },
  {
    id: "web-developer", 
    title: "Web Developer",
    icon: Code,
    description: "Frontend, backend, full-stack development",
    color: "bg-green-100 text-green-700 border-green-200",
    type: "freelancer"
  },
  {
    id: "software-developer",
    title: "Software Developer", 
    icon: Laptop,
    description: "Mobile apps, desktop software, APIs",
    color: "bg-purple-100 text-purple-700 border-purple-200",
    type: "freelancer"
  },
  // Client role
  {
    id: "client",
    title: "Client/Employer",
    icon: User,
    description: "Post jobs and hire freelancers",
    color: "bg-orange-100 text-orange-700 border-orange-200",
    type: "client"
  }
]

export function LoginModal({ open, onOpenChange }: LoginModalProps) {
  const [selectedRole, setSelectedRole] = useState<string>("")
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const { setUser } = useAuth()
  const navigate = useNavigate()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <div>
              <DialogTitle className="text-xl">Welcome to RemoKenya</DialogTitle>
              <p className="text-sm text-muted-foreground">Linking Kenya to the World</p>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="login" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Sign In</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email or Phone</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="email" 
                      type="text" 
                      placeholder="you@example.com or 0712 345 678" 
                      className="pl-10" 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="••••••••"
                      className="pl-10" 
                    />
                  </div>
                </div>

                <Button 
                  variant="kenyan"
                  className="w-full"
                  onClick={async () => {
                    const emailOrPhone = (document.getElementById('email') as HTMLInputElement)?.value;
                    const password = (document.getElementById('password') as HTMLInputElement)?.value;
                    try {
                      if (!emailOrPhone || !password) throw new Error('Please fill in all fields');
                      const response = await loginUser(emailOrPhone, password);
                      
                      // Update user context
                      setUser(response.user);
                      
                      toast.success("Login successful!");
                      onOpenChange(false);
                      
                      // Role-based routing
                      if (response.user.role === 2) {
                        navigate('/client-dashboard');
                      } else {
                        navigate('/dashboard');
                      }
                    } catch (err: any) {
                      toast.error(err.message || 'Login failed. Please try again.');
                    }
                  }}
                >
                  Sign In
                </Button>
                
                <div className="text-center">
                  <Button 
                    variant="link" 
                    className="text-sm text-muted-foreground"
                    onClick={() => setShowForgotPassword(true)}
                  >
                    Forgot your password?
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="register" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Create Account</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" placeholder="John Kamau" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="regEmail">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="regEmail" type="email" placeholder="your@email.com" className="pl-10" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="regPhone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="regPhone" type="tel" placeholder="0712 345 678" className="pl-10" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="regPassword">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="regPassword" type="password" placeholder="••••••••" className="pl-10" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Choose Your Role</Label>
                  <div className="grid gap-3">
                    {userRoles.map((role) => {
                      const Icon = role.icon
                      return (
                        <div
                          key={role.id}
                          className={`border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                            selectedRole === role.id 
                              ? 'border-kenyan bg-kenyan/5' 
                              : 'border-border hover:border-kenyan/50'
                          }`}
                          onClick={() => setSelectedRole(role.id)}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${role.color}`}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-medium text-foreground">{role.title}</h3>
                              <p className="text-sm text-muted-foreground">{role.description}</p>
                            </div>
                            {selectedRole === role.id && (
                              <Badge className="bg-kenyan text-white">Selected</Badge>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <Button 
                  variant="kenyan"
                  className="w-full"
                  disabled={!selectedRole}
                  onClick={async () => {
                    if (!selectedRole) return;
                    const fullName = (document.getElementById('fullName') as HTMLInputElement)?.value || '';
                    const email = (document.getElementById('regEmail') as HTMLInputElement)?.value || '';
                    const msisdn = (document.getElementById('regPhone') as HTMLInputElement)?.value || '';
                    const password = (document.getElementById('regPassword') as HTMLInputElement)?.value || '';
                    
                    try {
                      if (!fullName || !email || !msisdn || !password) throw new Error('Please fill in all fields');
                      
                      // Get the selected role type
                      const selectedRoleData = userRoles.find(role => role.id === selectedRole);
                      const isClient = selectedRoleData?.type === 'client';
                      
                      const registrationData = {
                        full_name: fullName,
                        email,
                        msisdn,
                        password,
                        location: { city: 'Nairobi', region: 'Nairobi', country: 'KE', postal_code: '00100' },
                        // Don't send skills during registration - will be added during profile completion
                      };
                      
                      // Use appropriate registration API based on role
                      if (isClient) {
                        await registerClient(registrationData);
                      } else {
                        await registerFreelancer(registrationData);
                      }
                      
                      toast.success('Registration successful! You can now log in.');
                      // Switch to login tab
                      const loginTab = document.querySelector('[value="login"]') as HTMLElement;
                      loginTab?.click();
                    } catch (err: any) {
                      toast.error(err.message || 'Registration failed. Please try again.');
                    }
                  }}
                >
                  Create Account
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
      
      <ForgotPasswordModal 
        open={showForgotPassword} 
        onOpenChange={setShowForgotPassword} 
      />
    </Dialog>
  )
}