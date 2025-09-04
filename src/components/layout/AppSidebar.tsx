import { useState } from "react"
import { 
  Home, 
  Search, 
  FileText, 
  FolderOpen, 
  Wallet, 
  MessageSquare, 
  Star, 
  Settings, 
  HelpCircle,
  LogOut,
  ChevronRight,
  Plus,
  Eye,
  Users
} from "lucide-react"
import { NavLink, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

// Freelancer navigation items
const freelancerNavigationItems = [
  { title: "Dashboard", url: "/dashboard", icon: Home },
  { title: "Find Tasks", url: "/find-tasks", icon: Search },
  { title: "My Bids", url: "/my-bids", icon: FileText },
  { title: "My Projects", url: "/my-projects", icon: FolderOpen },
  { title: "Wallet", url: "/wallet", icon: Wallet },
  { title: "Messages", url: "/messages", icon: MessageSquare },
  { title: "Reviews & Ratings", url: "/reviews", icon: Star },
  { title: "Profile Settings", url: "/profile", icon: Settings },
  { title: "Support", url: "/support", icon: HelpCircle },
]

// Client navigation items
const clientNavigationItems = [
  { title: "Dashboard", url: "/client-dashboard", icon: Home },
  { title: "Post Job", url: "/post-job", icon: Plus },
  { title: "View Bids", url: "/view-bids", icon: Eye },
  { title: "Manage Projects", url: "/manage-projects", icon: FolderOpen },
  { title: "Hire Freelancers", url: "/hire-freelancers", icon: Users },
  { title: "Wallet", url: "/wallet", icon: Wallet },
  { title: "Messages", url: "/messages", icon: MessageSquare },
  { title: "Reviews & Ratings", url: "/reviews", icon: Star },
  { title: "Profile Settings", url: "/profile", icon: Settings },
  { title: "Support", url: "/support", icon: HelpCircle },
]

export function AppSidebar() {
  const { state } = useSidebar()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const currentPath = location.pathname
  const collapsed = state === "collapsed"
  
  // Determine navigation items based on user role
  const isClient = user?.role === 2  // ROLE_CLIENT = 2
  const navigationItems = isClient ? clientNavigationItems : freelancerNavigationItems

  const handleLogout = () => {
    // Clear stored auth
    localStorage.removeItem('authToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('authUser')
    // Navigate to home page
    navigate('/')
  }

  const isActive = (path: string) => {
    if (path === "/dashboard") return currentPath === "/" || currentPath === "/dashboard"
    if (path === "/client-dashboard") return currentPath === "/client-dashboard"
    return currentPath.startsWith(path)
  }

  const getNavClassName = (isActiveRoute: boolean) => 
    cn(
      "w-full justify-start text-left font-medium transition-smooth",
      isActiveRoute 
        ? "bg-primary text-primary-foreground shadow-md" 
        : "text-muted-foreground hover:text-foreground hover:bg-muted"
    )

  return (
    <Sidebar className={cn("border-r border-border", collapsed ? "w-16" : "w-64")}>
      <SidebarHeader className="p-6 border-b border-border">
        <button 
          onClick={() => navigate(user ? (isClient ? '/client-dashboard' : '/dashboard') : '/')}
          className="flex items-center gap-3 w-full text-left hover:opacity-80 transition-opacity"
        >
          <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
            <span className="text-white font-bold text-lg">R</span>
          </div>
          {!collapsed && (
            <div>
              <h2 className="text-xl font-bold text-foreground">RemoKenya</h2>
              <p className="text-xs text-muted-foreground">Linking Kenya to the World</p>
            </div>
          )}
        </button>
      </SidebarHeader>

      <SidebarContent className="p-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navigationItems.map((item) => {
                const isActiveRoute = isActive(item.url)
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink to={item.url} className={getNavClassName(isActiveRoute)}>
                        <item.icon className={cn("h-5 w-5", collapsed ? "mx-auto" : "mr-3")} />
                        {!collapsed && (
                          <>
                            <span className="flex-1">{item.title}</span>
                            {isActiveRoute && <ChevronRight className="h-4 w-4" />}
                          </>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto pt-4 border-t border-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={handleLogout}
              >
                <LogOut className={cn("h-5 w-5", collapsed ? "mx-auto" : "mr-3")} />
                {!collapsed && <span>Logout</span>}
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarContent>
    </Sidebar>
  )
}