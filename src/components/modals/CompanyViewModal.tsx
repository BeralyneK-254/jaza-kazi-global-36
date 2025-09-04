import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import * as authApi from '@/lib/api/auth';
import { Loader2, Building2, MapPin, Calendar, Users, Mail, Phone } from 'lucide-react';

interface CompanyInfo {
  name: string;
  description: string;
  client_type: string;
  service_interests: string[];
  location?: {
    city: string;
    region: string;
    country: string;
  };
  created_at: string;
  user: {
    full_name: string;
    email: string;
    msisdn: string;
  };
}

interface CompanyViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientId: number;
}

export function CompanyViewModal({ isOpen, onClose, clientId }: CompanyViewModalProps) {
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && clientId) {
      loadCompanyInfo();
    }
  }, [isOpen, clientId]);

  const loadCompanyInfo = async () => {
    setLoading(true);
    try {
      const response = await authApi.getClientProfile(clientId);
      setCompanyInfo({
        name: response.company.name || 'Individual Client',
        description: response.company.description || 'No description provided',
        client_type: 'INDIVIDUAL', // Default since client_type not in API response
        service_interests: [], // Default since service_interests not in API response
        location: response.user.location,
        created_at: response.user.created_at,
        user: {
          full_name: response.user.full_name,
          email: response.user.email,
          msisdn: response.user.msisdn
        }
      });
    } catch (error) {
      console.error('Failed to load company info:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[600px]">
          <div className="flex items-center justify-center h-48">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!companyInfo) {
    return null;
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            {companyInfo.client_type === 'ORGANIZATION' ? 'Company Profile' : 'Client Profile'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Company/Client Header */}
          <div className="space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold">{companyInfo.name}</h2>
                <Badge variant="outline" className="mt-1">
                  {companyInfo.client_type === 'ORGANIZATION' ? 'Organization' : 'Individual'}
                </Badge>
              </div>
            </div>
            
            {companyInfo.description && (
              <p className="text-muted-foreground">{companyInfo.description}</p>
            )}
          </div>

          <Separator />

          {/* Contact Information */}
          <div className="space-y-3">
            <h3 className="font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Contact Information
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Contact Person:</span>
                <span>{companyInfo.user.full_name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{companyInfo.user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{companyInfo.user.msisdn}</span>
              </div>
            </div>
          </div>

          {/* Location */}
          {companyInfo.location && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location
                </h3>
                <div className="text-sm text-muted-foreground">
                  {[
                    companyInfo.location.city,
                    companyInfo.location.region,
                    companyInfo.location.country
                  ].filter(Boolean).join(', ')}
                </div>
              </div>
            </>
          )}

          {/* Service Interests */}
          {companyInfo.service_interests.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="font-medium">Service Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {companyInfo.service_interests.map((interest, index) => (
                    <Badge key={index} variant="secondary">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Member Since */}
          <Separator />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Member since {formatDate(companyInfo.created_at)}</span>
          </div>

          <div className="flex justify-end">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}