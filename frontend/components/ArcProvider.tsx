"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { BrowserProvider } from "ethers";
import { ARC_NETWORK } from "@/lib/arc";

type ArcContextValue = {
  address: string | null;
  provider: BrowserProvider | null;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchToArc: () => Promise<void>;
};

const ArcContext = createContext<ArcContextValue | null>(null);

declare global {
  interface Window {
    ethereum?: any;
  }
}

export function ArcProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return;
    const p = new BrowserProvider(window.ethereum);
    setProvider(p);

    window.ethereum.request({ method: "eth_accounts" }).then((accounts: string[]) => {
      if (accounts?.[0]) setAddress(accounts[0]);
    });

    const onAccountsChanged = (accounts: string[]) => {
      setAddress(accounts?.[0] || null);
    };

    window.ethereum.on?.("accountsChanged", onAccountsChanged);
    return () => window.ethereum.removeListener?.("accountsChanged", onAccountsChanged);
  }, []);

  async function switchToArc() {
    if (!window.ethereum) throw new Error("Wallet not found");
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: ARC_NETWORK.chainIdHex }]
      });
    } catch (error: any) {
      if (error?.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [ARC_NETWORK]
        });
      } else {
        throw error;
      }
    }
  }

  async function connect() {
    if (!window.ethereum) throw new Error("MetaMask or Rabby not found");
    const p = provider || new BrowserProvider(window.ethereum);
    setProvider(p);
    await switchToArc();
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    setAddress(accounts?.[0] || null);
  }

  function disconnect() {
    setAddress(null);
  }

  const value = useMemo(
    () => ({ address, provider, isConnected: !!address, connect, disconnect, switchToArc }),
    [address, provider]
  );

  return <ArcContext.Provider value={value}>{children}</ArcContext.Provider>;
}

export function useArc() {
  const ctx = useContext(ArcContext);
  if (!ctx) throw new Error("useArc must be used within ArcProvider");
  return ctx;
}
