import React from 'react';
import { ClaimRecord } from '@/services/solanaService';

interface DashboardMetricsProps {
  isVerified: boolean;
  funds: number;
  history: ClaimRecord[];
  onClaim?: () => void;
  isClaiming?: boolean;
}

export const DashboardMetrics: React.FC<DashboardMetricsProps> = ({ isVerified, funds, history, onClaim, isClaiming }) => {
  return (
    <div className="w-full animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Metric 1: Verification Status */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
            <svg className={`w-12 h-12 ${isVerified ? 'text-[var(--color-solana-green)]' : 'text-gray-300'} opacity-20`} fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Verification Status</h3>
          <div className="flex items-center gap-3">
            {isVerified ? (
              <span className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-sm font-semibold bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                Verified Student
              </span>
            ) : (
               <span className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-sm font-semibold bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-600/20">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                Pending Verification
              </span>
            )}
          </div>
          {isVerified && <p className="text-sm text-gray-400 mt-4">Smart contract verification complete.</p>}
        </div>

        {/* Metric 2: Estimated Scholarship Funds */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-md transition-shadow relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4">
            <span className="font-bold text-5xl text-[var(--color-sea-blue)] opacity-10">$</span>
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Estimated Scholarship Funds</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-gray-900">{funds.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            <span className="text-lg font-semibold text-[var(--color-soft-indigo)]">USDC</span>
          </div>
          <button 
            onClick={onClaim}
            disabled={isClaiming || funds <= 0 || !isVerified}
            className={`mt-4 w-full md:w-auto px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isClaiming || funds <= 0 || !isVerified ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-[var(--color-sea-blue)] hover:bg-[var(--color-sea-blue-light)] text-white'}`}
          >
            {isClaiming ? 'Processing...' : 'Claim Funds'}
          </button>
        </div>
      </div>

      {/* Metric 3: Claim History */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
          <h3 className="text-base font-semibold leading-6 text-gray-900">Claim History</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {history.length > 0 ? history.map((record) => (
            <div key={record.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">{record.id}</span>
                <span className="text-xs text-gray-500">{record.date}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-gray-900">+{record.amount} USDC</span>
                <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-50 text-green-700">
                  {record.status}
                </span>
              </div>
            </div>
          )) : (
            <div className="px-6 py-8 text-center text-sm text-gray-500">
              No claim history available yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
