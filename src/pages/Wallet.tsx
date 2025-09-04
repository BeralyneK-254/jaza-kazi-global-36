import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { StatCard } from "@/components/dashboard/StatCard"
import { DepositModal } from "@/components/modals/DepositModal"
import { 
  Wallet as WalletIcon, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownLeft,
  Download,
  Plus,
  History,
  CreditCard
} from "lucide-react"
import { useState, useEffect } from "react"
import { walletApi } from "@/lib/api/wallet"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"

const transactions = [
  {
    id: "TXN001",
    type: "credit",
    description: "Payment for Blog Writing Project",
    amount: "+ KES 15,000",
    date: "2024-01-20",
    status: "completed"
  },
  {
    id: "TXN002", 
    type: "debit",
    description: "Withdrawal to M-Pesa",
    amount: "- KES 25,000",
    date: "2024-01-18",
    status: "completed"
  },
  {
    id: "TXN003",
    type: "credit", 
    description: "Payment for Website Development",
    amount: "+ KES 45,000",
    date: "2024-01-15",
    status: "completed"
  },
  {
    id: "TXN004",
    type: "debit",
    description: "Platform Fee",
    amount: "- KES 750",
    date: "2024-01-15", 
    status: "completed"
  },
  {
    id: "TXN005",
    type: "credit",
    description: "Bonus Payment",
    amount: "+ KES 2,500",
    date: "2024-01-10",
    status: "completed"
  }
]

const withdrawalMethods = [
  {
    name: "M-Pesa",
    description: "Instant transfer to your M-Pesa account",
    fee: "KES 0",
    icon: "📱"
  },
  {
    name: "Bank Transfer",
    description: "Direct transfer to your bank account", 
    fee: "KES 50",
    icon: "🏦"
  },
  {
    name: "Equity Bank",
    description: "Instant transfer to Equity Bank",
    fee: "KES 25", 
    icon: "💳"
  }
]

export default function Wallet() {
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false)
  const [balanceData, setBalanceData] = useState({
    cashBalance: 0,
    coinBalance: 0
  })
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (user) {
      fetchBalances()
    }
  }, [user])

  const fetchBalances = async () => {
    try {
      setLoading(true)
      
      // Fetch both cash and coins balances from their respective endpoints
      const [cashBalanceRes, coinsBalanceRes] = await Promise.all([
        walletApi.getCashBalance(user!.user_id),
        walletApi.getCoinsBalance(user!.user_id)
      ])
      
      setBalanceData({
        cashBalance: cashBalanceRes.balance || 0,
        coinBalance: coinsBalanceRes.coins || 0
      })
    } catch (error) {
      console.error('Wallet balance fetch error:', error)
      toast({
        title: "Error", 
        description: "Failed to fetch wallet balance",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Wallet</h1>
          <p className="text-muted-foreground mt-2">Manage your earnings and withdrawals</p>
        </div>

        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Wallet Balance"
            value={loading ? "Loading..." : `KES ${(balanceData?.cashBalance || 0).toLocaleString()}`}
            subtitle="Ready for withdrawal"
            icon={WalletIcon}
            variant="success"
          />
          <StatCard
            title="BidCoins Balance"
            value={loading ? "Loading..." : `${(balanceData?.coinBalance || 0)} coins`}
            subtitle="For bidding on projects"
            icon={TrendingUp}
            variant="warning"
          />
          <StatCard
            title="Total Balance"
            value={loading ? "Loading..." : `KES ${((balanceData?.cashBalance || 0) + ((balanceData?.coinBalance || 0) * 0.01)).toLocaleString()}`}
            subtitle="Combined value"
            icon={ArrowUpRight}
            variant="default"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="kenyan" 
                className="w-full flex items-center gap-2"
                onClick={() => setIsDepositModalOpen(true)}
              >
                <Plus className="h-4 w-4" />
                Deposit Money
              </Button>
              <Button variant="outline" className="w-full flex items-center gap-2">
                <Download className="h-4 w-4" />
                Withdraw Money
              </Button>
              <Button variant="outline" className="w-full flex items-center gap-2">
                <History className="h-4 w-4" />
                View All Transactions
              </Button>
            </CardContent>
          </Card>

          {/* Withdrawal Methods */}
          <Card className="lg:col-span-2 card-shadow">
            <CardHeader>
              <CardTitle>Withdrawal Methods</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {withdrawalMethods.map((method) => (
                  <div key={method.name} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-smooth">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{method.icon}</span>
                      <div>
                        <h4 className="font-medium text-foreground">{method.name}</h4>
                        <p className="text-sm text-muted-foreground">{method.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground">Fee: {method.fee}</p>
                      <Button variant="outline" size="sm" className="mt-1">
                        Select
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Transaction History */}
        <Card className="card-shadow">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Transactions</CardTitle>
            <Button variant="outline" size="sm">
              Export Report
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${
                      transaction.type === 'credit' 
                        ? 'bg-success/10 text-success' 
                        : 'bg-destructive/10 text-destructive'
                    }`}>
                      {transaction.type === 'credit' ? 
                        <ArrowDownLeft className="h-4 w-4" /> : 
                        <ArrowUpRight className="h-4 w-4" />
                      }
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{transaction.description}</p>
                      <p className="text-sm text-muted-foreground">{transaction.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${
                      transaction.type === 'credit' ? 'text-success' : 'text-destructive'
                    }`}>
                      {transaction.amount}
                    </p>
                    <Badge variant="outline" className="text-xs">
                      {transaction.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <DepositModal
          isOpen={isDepositModalOpen}
          onClose={() => setIsDepositModalOpen(false)}
          onSuccess={fetchBalances}
        />
      </div>
    </DashboardLayout>
  )
}