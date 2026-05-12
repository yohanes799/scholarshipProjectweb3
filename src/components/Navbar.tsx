"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { useConnection } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

export const Navbar = () => {
  const { publicKey, disconnect, connected } = useWallet();
  const { setVisible } = useWalletModal();
  const { connection } = useConnection();
  const pathname = usePathname();
  const [balance, setBalance] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line
    setMounted(true);
  }, []);

  useEffect(() => {
    if (publicKey) {
      connection.getBalance(publicKey).then((bal) => {
        setBalance(bal / LAMPORTS_PER_SOL);
      });
      
      const id = connection.onAccountChange(publicKey, (account) => {
        setBalance(account.lamports / LAMPORTS_PER_SOL);
      });

      return () => {
        connection.removeAccountChangeListener(id);
      };
    } else {
      setTimeout(() => setBalance(null), 0);
    }
  }, [publicKey, connection]);

  const shortenAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 5)}...${address.slice(-4)}`;
  };

  return (
    <nav className="w-full border-b border-gray-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex-shrink-0 flex items-center">
            <Link href="/">
              <span className="text-2xl font-bold text-[var(--color-sea-blue)]">
                Edu<span className="text-[var(--color-soft-indigo)]">fine</span>
              </span>
            </Link>
          </div>
          
          <div className="flex bg-gray-50 p-1 rounded-full border border-gray-100">
            <Link 
              href="/" 
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                pathname === '/' 
                  ? 'bg-white shadow text-[var(--color-sea-blue)]' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Home
            </Link>
            <Link 
              href="/dashboard" 
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                pathname === '/dashboard' 
                  ? 'bg-white shadow text-[var(--color-sea-blue)]' 
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Dashboard
            </Link>
          </div>

          <div className="flex items-center">
            {mounted && connected && publicKey ? (
              <div className="flex items-center gap-3 bg-white border border-gray-200 p-1.5 rounded-xl shadow-sm">
                <div className="flex items-center bg-gray-50 rounded-lg px-3 py-1.5 border border-gray-100">
                  <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-700">
                    {balance !== null ? balance.toFixed(2) : '0.00'} SOL
                  </span>
                </div>
                <div className="flex items-center px-2 py-1 bg-[var(--color-sea-blue)]/10 text-[var(--color-sea-blue)] rounded-lg font-mono text-sm font-semibold">
                  {shortenAddress(publicKey.toBase58())}
                </div>
                <button 
                  onClick={disconnect}
                  className="bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-500 p-2 rounded-lg transition-colors group"
                  title="Disconnect Wallet"
                >
                  <svg className="w-5 h-5 group-hover:stroke-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            ) : mounted ? (
              <button 
                onClick={() => setVisible(true)}
                className="bg-gradient-to-r from-[var(--color-sea-blue)] to-[var(--color-soft-indigo)] hover:opacity-90 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md hover:shadow-lg flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
                Connect Wallet
              </button>
            ) : (
              <div className="w-32 h-10 bg-gray-200 animate-pulse rounded-xl"></div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
