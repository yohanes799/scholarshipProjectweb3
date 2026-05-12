// Mock service for Solana blockchain interaction
export const fetchStudentVerificationStatus = async (): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true); // Mocking that student is verified
    }, 1500); 
  });
};

export const fetchEstimatedFunds = async (): Promise<number> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(1500.50); // Moking 1500.50 USDC
    }, 1800); 
  });
};

export interface ClaimRecord {
  id: string;
  date: string;
  amount: number;
  status: 'Completed' | 'Pending';
}

export const fetchClaimHistory = async (): Promise<ClaimRecord[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 'tx-1abc', date: '2024-04-10', amount: 500, status: 'Completed' },
        { id: 'tx-2def', date: '2024-03-01', amount: 500, status: 'Completed' }
      ]);
    }, 2000);
  });
};
