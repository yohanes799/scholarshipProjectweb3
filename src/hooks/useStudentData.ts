import { useState, useEffect } from 'react';
import { fetchStudentVerificationStatus, fetchEstimatedFunds, fetchClaimHistory, ClaimRecord } from '@/services/solanaService';

export const useStudentData = (isConnected: boolean) => {
  const [isVerified, setIsVerified] = useState<boolean>(false);
  const [funds, setFunds] = useState<number>(0);
  const [history, setHistory] = useState<ClaimRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(!isConnected);

  useEffect(() => {
    if (!isConnected) {
      return;
    }

    const loadData = async () => {
      setIsLoading(true);
      try {
        const [verifiedStatus, estimatedFunds, claimHistory] = await Promise.all([
          fetchStudentVerificationStatus(),
          fetchEstimatedFunds(),
          fetchClaimHistory()
        ]);
        
        setIsVerified(verifiedStatus);
        setFunds(estimatedFunds);
        setHistory(claimHistory);
      } catch (error) {
        console.error("Error loading student data from blockchain", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [isConnected]);

  return { isVerified, funds, history, isLoading };
};
