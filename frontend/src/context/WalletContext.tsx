// frontend/src/context/WalletContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { connectMetaMask, hasMetaMask } from "../lib/ethers";

interface WalletContextType {
  walletAddress: string | null;
  isConnected: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  networkError: string | null;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);

  const switchToSepolia = async () => {
    try {
      await window.ethereum?.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xaa36a7" }], // Sepolia chain ID (11155111)
      });
      setNetworkError(null);
    } catch (error: any) {
      if (error.code === 4902) {
        await window.ethereum?.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: "0xaa36a7",
              chainName: "Sepolia",
              rpcUrls: ["https://eth-sepolia.g.alchemy.com/v2/ia-tpPc2_RWxXKXjSjweJ0pqKbv1K5XH"],
              nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
              blockExplorerUrls: ["https://sepolia.etherscan.io"],
            },
          ],
        });
      } else {
        setNetworkError("Please switch to the Sepolia network in MetaMask.");
      }
    }
  };

  const checkConnection = useCallback(async () => {
    if (hasMetaMask() && window.ethereum?.selectedAddress) {
      setWalletAddress(window.ethereum.selectedAddress);
      setIsConnected(true);
      // Verify network
      const chainId = await window.ethereum.request({ method: "eth_chainId" });
      if (chainId !== "0xaa36a7") {
        setNetworkError("Please switch to the Sepolia network in MetaMask.");
      }
    }
  }, []);

  const connectWallet = async () => {
    try {
      await switchToSepolia();
      const { address } = await connectMetaMask();
      setWalletAddress(address);
      setIsConnected(true);
      setNetworkError(null);
    } catch (err: any) {
      console.error("Wallet connection error:", err);
      alert(err.message || "Failed to connect wallet");
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    setIsConnected(false);
    setNetworkError(null);
  };

  useEffect(() => {
    checkConnection();
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts: string[]) => {
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          setIsConnected(true);
        } else {
          setWalletAddress(null);
          setIsConnected(false);
        }
      });
      window.ethereum.on("chainChanged", (chainId: string) => {
        if (chainId !== "0xaa36a7") {
          setNetworkError("Please switch to the Sepolia network in MetaMask.");
        } else {
          setNetworkError(null);
          checkConnection();
        }
      });
    }
    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners("accountsChanged");
        window.ethereum.removeAllListeners("chainChanged");
      }
    };
  }, [checkConnection]);

  return (
    <WalletContext.Provider value={{ walletAddress, isConnected, connectWallet, disconnectWallet, networkError }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
};