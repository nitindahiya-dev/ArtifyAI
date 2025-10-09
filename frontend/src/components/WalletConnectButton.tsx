// frontend/src/components/WalletConnectButton.tsx
"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useWallet } from "@/context/WalletContext";
import { hasMetaMask } from "../lib/ethers";

type Props = {
  onConnect?: () => Promise<void>;
};

export default function WalletConnectButton({ onConnect }: Props) {
  const { walletAddress, connectWallet, disconnectWallet } = useWallet();
  const [showTooltip, setShowTooltip] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  React.useEffect(() => {
    setIsInstalled(hasMetaMask());
    const interval = setInterval(() => {
      if (hasMetaMask()) {
        setIsInstalled(true);
        clearInterval(interval);
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const handleConnect = async () => {
    try {
      await (onConnect || connectWallet)();
      setShowTooltip(true);
    } catch (err: any) {
      alert(err.message || "Failed to connect");
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    setShowTooltip(false);
  };

  if (!isInstalled) {
    return (
      <motion.div whileHover={{ scale: 1.05 }}>
        <a
          className="btn bg-white text-black hover:bg-gray-100 border border-gray-800"
          href="https://metamask.io/download.html"
          target="_blank"
          rel="noreferrer"
        >
          Install MetaMask
        </a>
      </motion.div>
    );
  }

  return (
    <div className="relative">
      {walletAddress ? (
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="flex items-center space-x-3 bg-gray-900 rounded-full px-4 py-2 cursor-pointer border border-gray-800"
          onClick={() => setShowTooltip(!showTooltip)}
        >
          <div className="w-2 h-2 rounded-full bg-white"></div>
          <div className="font-mono text-sm">
            {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
          </div>
        </motion.div>
      ) : (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="btn bg-white text-black hover:bg-gray-100 border border-gray-800"
          onClick={handleConnect}
        >
          Connect Wallet
        </motion.button>
      )}

      {showTooltip && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full right-0 mt-2 bg-gray-900 border border-gray-800 rounded-xl p-4 w-64 z-20"
        >
          <div className="font-semibold mb-2">Connected Wallet</div>
          <div className="font-mono text-sm break-all mb-3 text-gray-300">{walletAddress}</div>
          <button
            className="text-sm text-gray-400 hover:text-white mr-4"
            onClick={() => {
              navigator.clipboard.writeText(walletAddress || "");
              setShowTooltip(false);
            }}
          >
            Copy Address
          </button>
          <button className="text-sm text-gray-400 hover:text-white" onClick={handleDisconnect}>
            Disconnect
          </button>
        </motion.div>
      )}
    </div>
  );
}