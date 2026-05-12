"use client";

import React, { FC, ReactNode, useMemo, useState, useEffect, useCallback } from 'react';
import { ConnectionProvider, WalletProvider, useWallet } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork, WalletError } from '@solana/wallet-adapter-base';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';
import '@solana/wallet-adapter-react-ui/styles.css';

export const WalletContextProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const network = WalletAdapterNetwork.Devnet;

    // You can also provide a custom RPC endpoint.
    const endpoint = useMemo(() => clusterApiUrl(network), [network]);

    const wallets = useMemo(
        () => [
            // Standard wallets (Phantom, Solflare, Backpack) are auto-detected 
            // by @solana/wallet-adapter-react via the Wallet Standard.
        ],
        []
    );

    // Menangkap error dari wallet adapter untuk menghindari console.error yang tidak perlu
    // terutama saat autoConnect gagal karena user belum memberikan izin sebelumnya.
    const onError = useCallback(
        (error: WalletError) => {
            if (error.name === 'WalletConnectionError' && error.message.includes('authorized')) {
                // Ignore the error if the user hasn't authorized the connection yet
                return;
            }
            console.error("Wallet error:", error);
        },
        []
    );

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect onError={onError}>
                <WalletModalProvider>
                    <NetworkGuard>
                        {children}
                    </NetworkGuard>
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
};

const NetworkGuard = ({ children }: { children: ReactNode }) => {
    const { publicKey, wallet } = useWallet();
    const [isMainnet, setIsMainnet] = useState(false);

    useEffect(() => {
        const checkNetwork = async () => {
            if (!publicKey || !wallet) {
                setIsMainnet(false);
                return;
            }

            // Detect if connected to Mainnet.
            // Wallets that support the Wallet Standard might expose their chain, 
            // or we can fallback to checking window objects for specific wallets.
            try {
                let connectedToMainnet = false;
                
                // Check standard wallet adapter properties
                if (wallet.adapter && 'network' in wallet.adapter && (wallet.adapter as unknown as { network: string }).network === WalletAdapterNetwork.Mainnet) {
                    connectedToMainnet = true;
                }
                
                // Fallback for Phantom specifically
                const win = window as unknown as { solana?: { isPhantom?: boolean; network?: string } };
                if (win?.solana?.isPhantom && win?.solana?.network === 'mainnet-beta') {
                    connectedToMainnet = true;
                }

                setIsMainnet(connectedToMainnet);
            } catch (error) {
                console.error("Failed to detect network", error);
            }
        };

        // Adding a slight delay to ensure the wallet object is fully populated after connection
        const timeoutId = setTimeout(checkNetwork, 500);
        return () => clearTimeout(timeoutId);
    }, [publicKey, wallet]);

    return (
        <>
            {isMainnet && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-2xl shadow-xl max-w-md w-full mx-4 text-center border border-gray-100">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Peringatan Mainnet!</h3>
                        <p className="text-gray-600 mb-6">
                            Anda saat ini terhubung ke jaringan Mainnet. SolEdu adalah aplikasi Devnet. Harap ubah jaringan wallet Anda ke Devnet untuk melanjutkan.
                        </p>
                        <button 
                            onClick={() => setIsMainnet(false)}
                            className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-medium transition-colors w-full shadow-sm"
                        >
                            Saya Mengerti
                        </button>
                    </div>
                </div>
            )}
            {children}
        </>
    );
};
