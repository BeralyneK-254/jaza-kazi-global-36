import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CreditCard, Smartphone, Banknote } from "lucide-react"
import { walletApi } from "@/lib/api/wallet"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"

interface DepositModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

export function DepositModal({ isOpen, onClose, onSuccess }: DepositModalProps) {
  const [amount, setAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "mpesa">("mpesa")
  const [mpesaNumber, setMpesaNumber] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user || !amount) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    const amountNumber = parseFloat(amount)
    if (amountNumber <= 0) {
      toast({
        title: "Error", 
        description: "Amount must be greater than 0",
        variant: "destructive"
      })
      return
    }

    if (paymentMethod === "mpesa" && !mpesaNumber) {
      toast({
        title: "Error",
        description: "M-Pesa number is required for M-Pesa payments",
        variant: "destructive"
      })
      return
    }

    try {
      setIsLoading(true)
      
      const result = await walletApi.purchaseCoins({
        user_id: user.user_id,
        amount: amountNumber,
        payment_method: paymentMethod,
        mpesa_number: paymentMethod === "mpesa" ? mpesaNumber : undefined
      })

      toast({
        title: "Success!",
        description: result.message || "Deposit initiated successfully"
      })

      // If there's an STK push URL, could open it in a new tab
      if (result.stk_push_url) {
        window.open(result.stk_push_url, '_blank')
      }

      onSuccess?.()
      handleClose()

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process deposit",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setAmount("")
    setPaymentMethod("mpesa") 
    setMpesaNumber("")
    setIsLoading(false)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Deposit to Wallet
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="amount">Amount (KES) *</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              min="1"
              step="0.01"
              required
              className="mt-1"
            />
          </div>

          <div>
            <Label>Payment Method *</Label>
            <Select value={paymentMethod} onValueChange={(value: "cash" | "mpesa") => setPaymentMethod(value)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mpesa">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    M-Pesa
                  </div>
                </SelectItem>
                <SelectItem value="cash">
                  <div className="flex items-center gap-2">
                    <Banknote className="h-4 w-4" />
                    Cash/Bank Transfer
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {paymentMethod === "mpesa" && (
            <div>
              <Label htmlFor="mpesa-number">M-Pesa Number *</Label>
              <Input
                id="mpesa-number"
                type="tel"
                value={mpesaNumber}
                onChange={(e) => setMpesaNumber(e.target.value)}
                placeholder="e.g., 254712345678"
                required
                className="mt-1"
              />
            </div>
          )}

          {paymentMethod === "cash" && (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                For cash/bank transfers, you'll receive instructions after clicking deposit.
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : "Deposit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}