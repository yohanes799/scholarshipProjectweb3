import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { WalletContextProvider } from "@/context/WalletContextProvider";
import { Navbar } from "@/components/Navbar";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Edufine - Web3 Scholarship Platform",
  description: "Empowering education with Solana blockchain by providing transparent and fast scholarship distribution.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-gray-50 w-full flex flex-col`}>
        <WalletContextProvider>
          <Toaster position="top-right" />
          <Navbar />
          <main className="flex-1 w-full flex flex-col">
            {children}
          </main>
        </WalletContextProvider>
      </body>
    </html>
  );
}
