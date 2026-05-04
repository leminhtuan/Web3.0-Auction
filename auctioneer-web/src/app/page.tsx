"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PlusCircle, Play, List, Wallet, Hammer, Car, Building2, Image as ImageIcon } from "lucide-react";
import { peraWallet } from "@/lib/algorand";
import MintForm from "@/components/MintForm";
import AuctionForm from "@/components/AuctionForm";

export default function Home() {
  const [accountAddress, setAccountAddress] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"tokenize" | "launch" | "active">("tokenize");

  useEffect(() => {
    if (peraWallet) {
      peraWallet.reconnectSession().then((accounts) => {
        if (accounts.length > 0) {
          setAccountAddress(accounts[0]);
        }
      });
    }
  }, []);

  const connectWallet = async () => {
    if (!peraWallet) return;
    try {
      const accounts = await peraWallet.connect();
      setAccountAddress(accounts[0]);
    } catch (e) {
      console.error(e);
    }
  };

  const disconnectWallet = () => {
    if (!peraWallet) return;
    peraWallet.disconnect();
    setAccountAddress(null);
  };

  return (
    <main className="max-w-6xl mx-auto p-6 min-h-screen">
      {/* Header */}
      <header className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-bold gradient-text">RWA Auctioneer</h1>
          <p className="text-gray-400 mt-2">Nền tảng đấu giá tài sản thực Web3.0</p>
        </div>
        
        {accountAddress ? (
          <div className="flex items-center gap-4">
            <div className="glass px-4 py-2 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-mono">{accountAddress.substring(0, 6)}...{accountAddress.substring(30)}</span>
            </div>
            <button 
              onClick={disconnectWallet}
              className="text-gray-400 hover:text-white text-sm"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button onClick={connectWallet} className="btn-primary flex items-center gap-2">
            <Wallet size={18} />
            Connect Pera Wallet
          </button>
        )}
      </header>

      {/* Navigation Tabs */}
      <div className="flex gap-4 mb-8">
        {[
          { id: "tokenize", label: "Số hoá (NFT)", icon: PlusCircle },
          { id: "launch", label: "Tạo phiên đấu giá", icon: Play },
          { id: "active", label: "Phiên đang chạy", icon: List },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all ${
              activeTab === tab.id 
                ? "glass bg-blue-500/10 border-blue-500/50 text-blue-400" 
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="glass p-8 min-h-[500px]">
        <AnimatePresence mode="wait">
          {activeTab === "tokenize" && (
            <motion.div
              key="tokenize"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <MintForm accountAddress={accountAddress} />
            </motion.div>
          )}

          {activeTab === "launch" && (
            <motion.div
              key="launch"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <AuctionForm accountAddress={accountAddress} />
            </motion.div>
          )}

          {activeTab === "active" && (
            <motion.div
              key="active"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center h-full text-gray-500"
            >
              <Hammer size={48} className="mb-4 opacity-20" />
              <p>Chưa có phiên đấu giá nào đang diễn ra.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Stats/Footer */}
      <footer className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60">
        <div className="glass p-4 flex items-center gap-4">
          <Car className="text-blue-400" />
          <div>
            <div className="text-xl font-bold">12</div>
            <div className="text-xs uppercase tracking-wider text-gray-500">Xe hơi đã đấu giá</div>
          </div>
        </div>
        <div className="glass p-4 flex items-center gap-4">
          <Building2 className="text-purple-400" />
          <div>
            <div className="text-xl font-bold">4</div>
            <div className="text-xs uppercase tracking-wider text-gray-500">Bất động sản</div>
          </div>
        </div>
        <div className="glass p-4 flex items-center gap-4">
          <ImageIcon className="text-green-400" />
          <div>
            <div className="text-xl font-bold">28</div>
            <div className="text-xs uppercase tracking-wider text-gray-500">Tranh nghệ thuật</div>
          </div>
        </div>
      </footer>
    </main>
  );
}
