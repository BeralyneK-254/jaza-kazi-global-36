import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail, Phone, Lock, ArrowLeft } from "lucide-react"

interface ForgotPasswordModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ForgotPasswordModal({ open, onOpenChange }: ForgotPasswordModalProps) {
  const [step, setStep] = useState<'request' | 'reset'>('request')
  const [userId, setUserId] = useState<number | null>(null)

  const handleRequestReset = async () => {
    const emailOrPhone = (document.getElementById('resetEmailOrPhone') as HTMLInputElement)?.value;
    try {
      const { requestPasswordReset } = await import('@/lib/api/auth');
      if (!emailOrPhone) throw new Error('Please enter your email or phone number');
      await requestPasswordReset(emailOrPhone);
      const { toast } = await import('@/hooks/use-toast');
      toast({ title: 'Reset code sent', description: 'Check your email or phone for the reset code.' });
      setStep('reset');
    } catch (err: any) {
      const { toast } = await import('@/hooks/use-toast');
      toast({ title: 'Failed to send reset code', description: err.message || 'Please try again', variant: 'destructive' as any });
    }
  };

  const handleResetPassword = async () => {
    const resetCode = (document.getElementById('resetCode') as HTMLInputElement)?.value;
    const newPassword = (document.getElementById('newPassword') as HTMLInputElement)?.value;
    const confirmPassword = (document.getElementById('confirmPassword') as HTMLInputElement)?.value;
    
    try {
      if (!resetCode || !newPassword || !confirmPassword) throw new Error('Please fill in all fields');
      if (newPassword !== confirmPassword) throw new Error('Passwords do not match');
      if (!userId) throw new Error('User ID not found. Please restart the process.');
      
      const { resetPassword } = await import('@/lib/api/auth');
      await resetPassword(userId, resetCode, newPassword);
      const { toast } = await import('@/hooks/use-toast');
      toast({ title: 'Password reset successful', description: 'You can now log in with your new password.' });
      onOpenChange(false);
      setStep('request');
      setUserId(null);
    } catch (err: any) {
      const { toast } = await import('@/hooks/use-toast');
      toast({ title: 'Password reset failed', description: err.message || 'Please try again', variant: 'destructive' as any });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <div>
              <DialogTitle className="text-xl">Reset Password</DialogTitle>
              <p className="text-sm text-muted-foreground">Get back to connecting with opportunities</p>
            </div>
          </div>
        </DialogHeader>

        {step === 'request' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Request Reset Code</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="resetEmailOrPhone">Email or Phone Number</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="resetEmailOrPhone" 
                    type="text" 
                    placeholder="you@example.com or 0712 345 678" 
                    className="pl-10" 
                  />
                </div>
              </div>

              <Button 
                variant="kenyan"
                className="w-full"
                onClick={handleRequestReset}
              >
                Send Reset Code
              </Button>
              
              <div className="text-center">
                <Button 
                  variant="link" 
                  className="text-sm text-muted-foreground"
                  onClick={() => onOpenChange(false)}
                >
                  Back to Login
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 'reset' && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep('request')}
                  className="p-1 h-auto"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <CardTitle className="text-lg">Enter Reset Code</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="resetCode">Reset Code</Label>
                <Input 
                  id="resetCode" 
                  type="text" 
                  placeholder="Enter the code you received" 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="newPassword" 
                    type="password" 
                    placeholder="••••••••"
                    className="pl-10" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="confirmPassword" 
                    type="password" 
                    placeholder="••••••••"
                    className="pl-10" 
                  />
                </div>
              </div>

              <Button 
                variant="kenyan"
                className="w-full"
                onClick={handleResetPassword}
              >
                Reset Password
              </Button>
            </CardContent>
          </Card>
        )}
      </DialogContent>
    </Dialog>
  )
}