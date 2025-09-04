import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { 
  Wallet, 
  CreditCard, 
  Smartphone, 
  Building, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  DollarSign,
  ArrowRight,
  History,
  Info,
  Shield,
  TrendingUp
} from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { useState } from "react"

const paymentMethods = [
  {
    id: "mpesa",
    name: "M-Pesa",
    icon: Smartphone,
    fee: "1% + KES 10",
    processingTime: "Instant",
    minAmount: 100,
    maxAmount: 150000,
    description: "Send directly to your M-Pesa number"
  },
  {
    id: "bank",
    name: "Bank Transfer",
    icon: Building,
    fee: "KES 50",
    processingTime: "1-3 business days",
    minAmount: 1000,
    maxAmount: 1000000,
    description: "Transfer to your bank account"
  },
  {
    id: "paypal",
    name: "PayPal",
    icon: CreditCard,
    fee: "2.5%",
    processingTime: "Instant",
    minAmount: 500,
    maxAmount: 500000,
    description: "Withdraw to your PayPal account"
  }
]

const recentWithdrawals = [
  {
    id: "WTH001",
    amount: 25000,
    method: "M-Pesa",
    status: "completed",
    date: "2024-02-03",
    fee: 260,
    reference: "MPD4567890"
  },
  {
    id: "WTH002", 
    amount: 15000,
    method: "Bank Transfer",
    status: "processing",
    date: "2024-02-01",
    fee: 50,
    reference: "BNK1234567"
  },
  {
    id: "WTH003",
    amount: 8500,
    method: "M-Pesa",
    status: "completed",
    date: "2024-01-28",
    fee: 95,
    reference: "MPD3456789"
  }
]

const statusColors = {
  completed: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
  processing: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
}

export default function WithdrawFunds() {
  const [selectedMethod, setSelectedMethod] = useState("mpesa")
  const [amount, setAmount] = useState("")
  
  const availableBalance = 48250
  const pendingWithdrawals = 15000
  const selectedPaymentMethod = paymentMethods.find(m => m.id === selectedMethod)
  
  const calculateFee = (amount: number) => {
    if (!selectedPaymentMethod) return 0
    
    switch (selectedMethod) {
      case "mpesa":
        return Math.round(amount * 0.01) + 10
      case "bank":
        return 50
      case "paypal":
        return Math.round(amount * 0.025)
      default:
        return 0
    }
  }

  const withdrawalAmount = parseFloat(amount) || 0
  const fee = calculateFee(withdrawalAmount)
  const totalDeduction = withdrawalAmount + fee

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Withdraw Funds</h1>
            <p className="text-muted-foreground mt-2">Transfer your earnings to your preferred payment method</p>
          </div>
          
          <Button variant="outline">
            <History className="h-4 w-4 mr-2" />
            View All Transactions
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Withdrawal Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Balance Overview */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Wallet Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-success mb-1">
                      KES {availableBalance.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">Available Balance</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-warning mb-1">
                      KES {pendingWithdrawals.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">Pending Withdrawals</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary mb-1">
                      KES {(availableBalance + pendingWithdrawals).toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Earnings</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Withdrawal Form */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Withdraw Funds
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Payment Method Selection */}
                <div>
                  <Label className="text-base font-medium">Select Payment Method</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                    {paymentMethods.map((method) => (
                      <Card
                        key={method.id}
                        className={`cursor-pointer transition-all ${
                          selectedMethod === method.id 
                            ? 'ring-2 ring-primary bg-primary/5' 
                            : 'hover:shadow-md'
                        }`}
                        onClick={() => setSelectedMethod(method.id)}
                      >
                        <CardContent className="p-4 text-center">
                          <method.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
                          <div className="font-medium">{method.name}</div>
                          <div className="text-sm text-muted-foreground">{method.fee}</div>
                          <div className="text-xs text-muted-foreground mt-1">{method.processingTime}</div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {selectedPaymentMethod && (
                  <>
                    {/* Method Details */}
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        <strong>{selectedPaymentMethod.name}:</strong> {selectedPaymentMethod.description}
                        <br />
                        Min: KES {selectedPaymentMethod.minAmount.toLocaleString()} | 
                        Max: KES {selectedPaymentMethod.maxAmount.toLocaleString()}
                      </AlertDescription>
                    </Alert>

                    {/* Amount Input */}
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="amount">Withdrawal Amount (KES)</Label>
                        <Input
                          id="amount"
                          type="number"
                          placeholder="Enter amount"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="mt-2"
                          max={availableBalance}
                          min={selectedPaymentMethod.minAmount}
                        />
                        <div className="flex justify-between text-sm text-muted-foreground mt-1">
                          <span>Min: KES {selectedPaymentMethod.minAmount.toLocaleString()}</span>
                          <span>Max: KES {Math.min(availableBalance, selectedPaymentMethod.maxAmount).toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Quick Amount Buttons */}
                      <div className="flex flex-wrap gap-2">
                        {[5000, 10000, 25000, availableBalance].map((quickAmount) => (
                          <Button
                            key={quickAmount}
                            variant="outline"
                            size="sm"
                            onClick={() => setAmount(quickAmount.toString())}
                            disabled={quickAmount > availableBalance || quickAmount < selectedPaymentMethod.minAmount}
                          >
                            {quickAmount === availableBalance ? 'All' : `KES ${quickAmount.toLocaleString()}`}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Payment Details Based on Method */}
                    {selectedMethod === "mpesa" && (
                      <div>
                        <Label htmlFor="mpesa-number">M-Pesa Number</Label>
                        <Input
                          id="mpesa-number"
                          placeholder="254712345678"
                          className="mt-2"
                        />
                      </div>
                    )}

                    {selectedMethod === "bank" && (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="bank-name">Bank Name</Label>
                          <Select>
                            <SelectTrigger className="mt-2">
                              <SelectValue placeholder="Select your bank" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="kcb">KCB Bank</SelectItem>
                              <SelectItem value="equity">Equity Bank</SelectItem>
                              <SelectItem value="coop">Co-operative Bank</SelectItem>
                              <SelectItem value="stanbic">Stanbic Bank</SelectItem>
                              <SelectItem value="standard">Standard Chartered</SelectItem>
                              <SelectItem value="absa">Absa Bank</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="account-number">Account Number</Label>
                          <Input
                            id="account-number"
                            placeholder="Enter your account number"
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label htmlFor="account-name">Account Name</Label>
                          <Input
                            id="account-name"
                            placeholder="Account holder name"
                            className="mt-2"
                          />
                        </div>
                      </div>
                    )}

                    {selectedMethod === "paypal" && (
                      <div>
                        <Label htmlFor="paypal-email">PayPal Email</Label>
                        <Input
                          id="paypal-email"
                          type="email"
                          placeholder="your-email@example.com"
                          className="mt-2"
                        />
                      </div>
                    )}

                    {/* Transaction Summary */}
                    {withdrawalAmount > 0 && (
                      <Card className="bg-muted/30">
                        <CardContent className="p-4">
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span>Withdrawal Amount</span>
                              <span>KES {withdrawalAmount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Processing Fee</span>
                              <span>KES {fee.toLocaleString()}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between font-medium">
                              <span>Total Deduction</span>
                              <span>KES {totalDeduction.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span>Remaining Balance</span>
                              <span>KES {(availableBalance - totalDeduction).toLocaleString()}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Submit Button */}
                    <Button 
                      className="w-full" 
                      size="lg"
                      disabled={
                        !amount || 
                        withdrawalAmount < selectedPaymentMethod.minAmount || 
                        withdrawalAmount > availableBalance ||
                        totalDeduction > availableBalance
                      }
                    >
                      <ArrowRight className="h-5 w-5 mr-2" />
                      Withdraw KES {withdrawalAmount.toLocaleString()}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Security Info */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Shield className="h-5 w-5" />
                  Security & Trust
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <p>Bank-level security encryption</p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <p>Secure payment processing</p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <p>24/7 fraud monitoring</p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <p>Money-back guarantee</p>
                </div>
              </CardContent>
            </Card>

            {/* Processing Times */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Clock className="h-5 w-5" />
                  Processing Times
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {paymentMethods.map((method) => (
                  <div key={method.id} className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <method.icon className="h-4 w-4" />
                      {method.name}
                    </span>
                    <span className="text-muted-foreground">{method.processingTime}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Withdrawals */}
            <Card className="card-shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Recent Withdrawals</CardTitle>
                <Button variant="ghost" size="sm">View All</Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentWithdrawals.map((withdrawal) => (
                  <div key={withdrawal.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">KES {withdrawal.amount.toLocaleString()}</span>
                      <Badge className={statusColors[withdrawal.status as keyof typeof statusColors]}>
                        {withdrawal.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <span>{withdrawal.method}</span>
                        <span>{withdrawal.date}</span>
                      </div>
                      <div className="flex justify-between mt-1">
                        <span>Fee: KES {withdrawal.fee}</span>
                        <span className="font-mono text-xs">{withdrawal.reference}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Earning Stats */}
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5" />
                  This Month
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Earned</span>
                  <span className="font-medium">KES 89,250</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Withdrawn</span>
                  <span className="font-medium">KES 65,000</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Fees Paid</span>
                  <span className="font-medium">KES 1,405</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}