import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { projectsApi, Project } from '@/lib/api/projects';
import { walletApi } from '@/lib/api/wallet';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Coins, Clock, Upload, AlertCircle } from 'lucide-react';
import { PurchaseCoinsModal } from './PurchaseCoinsModal';

interface BidModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  onBidSubmitted: () => void;
}

export function BidModal({ isOpen, onClose, project, onBidSubmitted }: BidModalProps) {
  const [coverLetter, setCoverLetter] = useState('');
  const [screenshots, setScreenshots] = useState<File[]>([]);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userCoins, setUserCoins] = useState(0);
  const [isLoadingCoins, setIsLoadingCoins] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  // Load user's coin balance when modal opens
  useEffect(() => {
    if (isOpen && user) {
      loadUserCoins();
    }
  }, [isOpen, user]);

  const loadUserCoins = async () => {
    if (!user) return;
    
    setIsLoadingCoins(true);
    try {
      const coinsBalance = await walletApi.getCoinsBalance(user.user_id);
      setUserCoins(coinsBalance.coins || 0);
    } catch (error) {
      console.error('Failed to load coins balance:', error);
    } finally {
      setIsLoadingCoins(false);
    }
  };

  const handleScreenshotsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 5) {
      toast({
        title: 'Too many files',
        description: 'You can only upload up to 5 screenshots.',
        variant: 'destructive',
      });
      return;
    }
    setScreenshots(files);
  };

  const handleCvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type !== 'application/pdf') {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PDF file for your CV.',
        variant: 'destructive',
      });
      return;
    }
    setCvFile(file || null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!project || !user) return;

    // Check if user has enough coins
    if (userCoins < project.bid_coin_requirement) {
      toast({
        title: 'Insufficient BidCoins',
        description: `You need ${project.bid_coin_requirement} BidCoins to bid on this project. You have ${userCoins} coins.`,
        variant: 'destructive',
      });
      setShowPurchaseModal(true);
      return;
    }

    if (!coverLetter.trim()) {
      toast({
        title: 'Cover letter required',
        description: 'Please provide a cover letter for your bid.',
        variant: 'destructive',
      });
      return;
    }

    if (screenshots.length === 0) {
      toast({
        title: 'Screenshots required',
        description: 'Please upload at least one screenshot of your related projects.',
        variant: 'destructive',
      });
      return;
    }

    if (!cvFile) {
      toast({
        title: 'CV required',
        description: 'Please upload your CV in PDF format.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // For now, we'll submit without files - in a real implementation, 
      // you'd upload files to storage first and include URLs
      const response = await projectsApi.bidOnProject(
        project.id,
        user.user_id,
        coverLetter,
        0 // Using 0 since we're using coins instead of KES amount
      );

      if (response.success) {
        toast({
          title: 'Bid submitted successfully!',
          description: `Your bid has been placed. ${response.deducted_coins} coins deducted.`,
        });
        
        setCoverLetter('');
        setScreenshots([]);
        setCvFile(null);
        onBidSubmitted();
        onClose();
        loadUserCoins(); // Refresh coin balance
      } else {
        toast({
          title: 'Bid submission failed',
          description: response.message || 'Failed to submit your bid.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to submit bid.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePurchaseComplete = () => {
    loadUserCoins(); // Refresh coin balance after purchase
    setShowPurchaseModal(false);
  };

  if (!project) return null;

  const hasEnoughCoins = userCoins >= project.bid_coin_requirement;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Place Your Bid</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Project Summary */}
            <div className="bg-muted/30 p-4 rounded-lg space-y-2">
              <h3 className="font-semibold text-foreground">{project.title}</h3>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Coins className="h-4 w-4" />
                  Budget: KES {(project.minimum_budget || 0).toLocaleString()}-{(project.maximum_budget || 0).toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  Required coins: {project.bid_coin_requirement}
                </span>
              </div>
            </div>

            {/* Coin Balance Status */}
            <div className={`p-4 rounded-lg border ${hasEnoughCoins ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Coins className={`h-5 w-5 ${hasEnoughCoins ? 'text-green-600' : 'text-red-600'}`} />
                  <span className="font-medium">
                    {isLoadingCoins ? 'Loading...' : `Your BidCoins: ${userCoins}`}
                  </span>
                </div>
                {!hasEnoughCoins && (
                  <Button 
                    onClick={() => setShowPurchaseModal(true)}
                    size="sm"
                    variant="kenyan"
                  >
                    Purchase Coins
                  </Button>
                )}
              </div>
              {!hasEnoughCoins && (
                <div className="flex items-center gap-1 mt-2 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  <span>You need {project.bid_coin_requirement - userCoins} more coins to bid</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="coverLetter">Cover Letter *</Label>
                <Textarea
                  id="coverLetter"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Explain why you're the best fit for this project..."
                  className="min-h-[120px]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="screenshots">Project Screenshots * (Max 5 files)</Label>
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  <Input
                    id="screenshots"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleScreenshotsChange}
                    className="cursor-pointer"
                  />
                </div>
                {screenshots.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {screenshots.length} screenshot(s) selected
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cv">CV/Resume * (PDF only)</Label>
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  <Input
                    id="cv"
                    type="file"
                    accept=".pdf"
                    onChange={handleCvChange}
                    className="cursor-pointer"
                  />
                </div>
                {cvFile && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {cvFile.name}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  variant="kenyan" 
                  disabled={isSubmitting || !hasEnoughCoins}
                >
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Bid ({project.bid_coin_requirement} coins)
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      <PurchaseCoinsModal
        isOpen={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
        requiredCoins={project?.bid_coin_requirement}
        onPurchaseComplete={handlePurchaseComplete}
      />
    </>
  );
}