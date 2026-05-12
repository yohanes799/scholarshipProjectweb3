"use client";

import React, { useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useStudentData } from '@/hooks/useStudentData';
import { useScholarship } from '@/hooks/useScholarship';
import { DashboardMetrics } from '@/components/DashboardMetrics';
import { SkeletonLoading } from '@/components/SkeletonLoading';

export default function DashboardPage() {
  const { connected } = useWallet();
  // Data dari API/Mock
  const { isVerified: dummyVerified, funds: dummyFunds, history, isLoading: isDummyLoading } = useStudentData(connected);
  
  // Data langsung dari Smart Contract (Anchor)
  const { profile, loading: isProfileLoading, executeClaim } = useScholarship();
  
  const [mounted, setMounted] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line
    setMounted(true);
  }, []);

  const handleClaim = async () => {
    setIsClaiming(true);
    await executeClaim();
    setIsClaiming(false);
  };

  // Kombinasikan Loading
  const isLoading = isDummyLoading || isProfileLoading;
  
  // Memprioritaskan data on-chain dari Smart Contract, fallback ke data Dummy jika profil belum dibuat on-chain
  const isVerified = profile ? profile.isVerified : dummyVerified;
  // anchor mengembalikan u64 sebagai objek BN (BigNumber), kita convert ke number.
  // Jika ini token dengan desimal (misal USDC 6 digit desimal), bisa disesuaikan dengan (toNumber() / 1e6)
  const funds = profile ? (profile.amount.toNumber() / 1e6) : dummyFunds;

  if (!mounted) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full animate-fade-in">
        <SkeletonLoading />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">
          Monitor your Web3 verification status, scholarship funds, and claim history.
        </p>
      </div>

      {!connected ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 ring-8 ring-gray-50/50">
            <svg className="w-8 h-8 text-[var(--color-sea-blue)] opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Wallet Disconnected</h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">Please connect your Solana wallet to access your student profile and scholarship funds.</p>
        </div>
      ) : isLoading ? (
        <div className="animate-fade-in">
           <SkeletonLoading />
        </div>
      ) : (
        <DashboardMetrics 
          isVerified={isVerified}
          funds={funds}
          history={history}
          onClaim={handleClaim}
          isClaiming={isClaiming}
        />
      )}
    </div>
  );
}
