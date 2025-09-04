// API service for wallet management
const BASE_URL = 'https://rk-wallet-service.devsinkenya.com';

// Types for wallet operations
export interface WalletBalance {
  balance: number;
  currency: string;
}

export interface CoinsBalance {
  coins: number;
}

export interface WithdrawalRequest {
  amount: number;
  mpesa_number: string;
}

export interface WithdrawalHistory {
  id: number;
  amount: number;
  status: string;
  created_at: string;
  mpesa_number: string;
}

export interface PaymentHistory {
  id: number;
  amount: number;
  type: string;
  status: string;
  created_at: string;
  description: string;
}

export interface CreditRequest {
  user_id: number;
  amount: number;
  description?: string;
}

export interface PurchaseCoinsRequest {
  user_id: number;
  amount: number;
  payment_method: 'cash' | 'mpesa';
  mpesa_number?: string;
}

export interface ServicePaymentRequest {
  from_user_id: number;
  to_user_id: number;
  amount: number;
  project_id: number;
  description?: string;
}

// API functions
export const walletApi = {
  // Get cash balance
  async getCashBalance(userId: number): Promise<WalletBalance> {
    const response = await fetch(`${BASE_URL}/v1/wallet/${userId}/balance`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch cash balance');
    }
    
    const data = await response.json();
    return {
      balance: data.cashBalance || 0,
      currency: 'KES'
    };
  },

  // Get coins balance
  async getCoinsBalance(userId: number): Promise<CoinsBalance> {
    const response = await fetch(`${BASE_URL}/v1/wallet/${userId}/coins-balance`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch coins balance');
    }
    
    const data = await response.json();
    return {
      coins: data.coinBalance || 0
    };
  },

  // Withdraw cash
  async withdrawCash(withdrawalData: WithdrawalRequest): Promise<{ message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/wallet/withdraw`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify(withdrawalData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to process withdrawal');
    }
    
    return response.json();
  },

  // Get withdrawal history
  async getWithdrawalHistory(userId: number): Promise<WithdrawalHistory[]> {
    const response = await fetch(`${BASE_URL}/v1/wallet/${userId}/withdrawals`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch withdrawal history');
    }
    
    const data = await response.json();
    return data.withdrawals || [];
  },

  // Credit cash to user (for client payments to freelancers)
  async creditCash(creditData: CreditRequest): Promise<{ message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/wallet/credit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify(creditData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to credit cash');
    }
    
    return response.json();
  },

  // Process service payment
  async processServicePayment(paymentData: ServicePaymentRequest): Promise<{ message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/wallet/service-payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify(paymentData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to process service payment');
    }
    
    return response.json();
  },

  // Get payment history
  async getPaymentHistory(userId: number): Promise<PaymentHistory[]> {
    const response = await fetch(`${BASE_URL}/v1/wallet/${userId}/payment-history`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch payment history');
    }
    
    const data = await response.json();
    return data.payments || [];
  },

  // Purchase coins
  async purchaseCoins(purchaseData: PurchaseCoinsRequest): Promise<{ message: string; success: boolean; stk_push_url?: string }> {
    const response = await fetch(`${BASE_URL}/v1/wallet/purchase-coins`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify(purchaseData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to purchase coins');
    }
    
    return response.json();
  },

  // Deduct coins (used in bidding)
  async deductCoins(userId: number, amount: number): Promise<{ message: string; success: boolean }> {
    const response = await fetch(`${BASE_URL}/v1/wallet/deduct-coins`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({
        user_id: userId,
        amount: amount,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to deduct coins');
    }
    
    return response.json();
  },
};

// Helper functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const formatCoins = (amount: number): string => {
  return `${amount} coins`;
};