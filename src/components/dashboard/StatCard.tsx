import { Card, CardContent } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  variant?: "default" | "success" | "warning" | "destructive"
  trend?: {
    value: string
    isPositive: boolean
  }
}

const variantStyles = {
  default: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success", 
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive"
}

export function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  variant = "default",
  trend 
}: StatCardProps) {
  return (
    <Card className="card-shadow hover:card-elevated transition-smooth">
      <CardContent className="p-4 lg:p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1 lg:space-y-2 min-w-0 flex-1">
            <p className="text-xs lg:text-sm font-medium text-muted-foreground truncate">{title}</p>
            <div className="space-y-1">
              <p className="text-lg lg:text-2xl font-bold text-foreground truncate">{value}</p>
              {subtitle && (
                <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
              )}
              {trend && (
                <div className={cn(
                  "text-xs font-medium",
                  trend.isPositive ? "text-success" : "text-destructive"
                )}>
                  {trend.isPositive ? "+" : ""}{trend.value}
                </div>
              )}
            </div>
          </div>
          <div className={cn(
            "p-2 lg:p-3 rounded-xl flex-shrink-0 ml-2",
            variantStyles[variant]
          )}>
            <Icon className="h-4 w-4 lg:h-6 lg:w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}