import React from 'react';
import Link from 'next/link';

export const Hero = () => {
  return (
    <div className="relative isolate px-6 pt-14 lg:px-8 bg-gradient-to-b from-gray-50 to-white min-h-[calc(100vh-4rem)] flex items-center">
      {/* Decorative Background Blob */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div
          className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#14F195] to-[var(--color-soft-indigo)] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
          style={{
            clipPath:
              'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
          }}
        />
      </div>

      <div className="mx-auto max-w-2xl py-24 sm:py-32 lg:py-48 animate-fade-in">
        <div className="text-center">
          <div className="flex flex-col items-center justify-center mb-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 mb-4 bg-gradient-to-tr from-[var(--color-sea-blue)] to-[var(--color-soft-indigo)] rounded-2xl shadow-xl flex items-center justify-center transform hover:scale-105 transition-transform duration-300">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                className="w-10 h-10 text-white drop-shadow-md"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                <path d="M6 12v5c3 3 9 3 12 0v-5"/>
              </svg>
            </div>
            <div className="inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold text-[var(--color-sea-blue)] ring-1 ring-inset ring-[var(--color-soft-indigo)]/20 bg-[var(--color-soft-indigo)]/10">
              Powered by Solana
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Empowering Education with <span className="text-[var(--color-sea-blue)]">Web3</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Edufine brings transparent and fast scholarship distribution using smart contracts. 
            Connect your wallet to verify your student identity and claim your educational funds seamlessly.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link
              href="/dashboard"
              className="rounded-lg bg-[var(--color-sea-blue)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--color-soft-indigo)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-sea-blue)] transition-all"
            >
              Go to Dashboard
            </Link>
            <a href="#" className="text-sm font-semibold leading-6 text-gray-900 hover:text-[var(--color-soft-indigo)] transition-colors">
              Learn more <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
