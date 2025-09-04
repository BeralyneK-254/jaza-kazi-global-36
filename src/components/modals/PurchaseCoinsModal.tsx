import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { walletApi } from '@/lib/api/wallet';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Coins, CreditCard } from 'lucide-react';

interface PurchaseCoinsModalProps {
  isOpen: boolean;
  onClose: () => void;
  requiredCoins?: number;
  onPurchaseComplete: () => void;
}

const COIN_PACKAGES = [
  { coins: 5, price: 50, popular: false },
  { coins: 10, price: 100, popular: true },
  { coins: 25, price: 200, popular: false },
  { coins: 50, price: 350, popular: false },
];

export function PurchaseCoinsModal({ 
  isOpen, 
  onClose, 
  requiredCoins, 
  onPurchaseComplete 
}: PurchaseCoinsModalProps) {
  const [selectedPackage, setSelectedPackage] = useState(COIN_PACKAGES[1]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handlePurchase = async () => {
    if (!user?.user_id) return;

    setIsProcessing(true);
    try {
      await walletApi.purchaseCoins({
        user_id: user.user_id,
        amount: selectedPackage.price,
        payment_method: 'mpesa'
      });

      toast({
        title: 'Purchase Successful!',
        description: `${selectedPackage.coins} coins have been added to your account.`,
      });

      onPurchaseComplete();
      onClose();
    } catch (error) {
      toast({
        title: 'Purchase Failed',
        description: error instanceof Error ? error.message : 'Failed to purchase coins.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-warning" />
            Purchase Bid Coins
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {requiredCoins && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              <p className="text-sm text-destructive">
                You need at least <strong>{requiredCoins} coins</strong> to bid on this project.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="font-medium">Select a package:</h3>
            <div className="grid grid-cols-2 gap-3">
              {COIN_PACKAGES.map((pkg) => (
                <Card 
                  key={pkg.coins}
                  className={`cursor-pointer transition-all ${
                    selectedPackage.coins === pkg.coins 
                      ? 'ring-2 ring-primary border-primary' 
                      : 'hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedPackage(pkg)}
                >
                  <CardContent className="p-4 text-center">
                    {pkg.popular && (
                      <Badge variant="secondary" className="mb-2">Popular</Badge>
                    )}
                    <div className="space-y-2">
                      <div className="flex items-center justify-center gap-1">
                        <Coins className="h-4 w-4 text-warning" />
                        <span className="font-bold text-lg">{pkg.coins}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">coins</p>
                      <p className="font-medium text-success">KES {pkg.price}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="bg-muted/30 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span>Selected Package:</span>
              <span className="font-medium">{selectedPackage.coins} coins</span>
            </div>
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total:</span>
              <span className="text-success">KES {selectedPackage.price}</span>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              variant="kenyan" 
              onClick={handlePurchase}
              disabled={isProcessing}
            >
              {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <CreditCard className="mr-2 h-4 w-4" />
              Pay with M-Pesa
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}