"use client";

import { useArc } from "./ArcProvider";
import { shortAddress } from "@/lib/utils";

export function ConnectButton() {
  const { connect, address, isConnected } = useArc();

  return (
    <button className="btn-nav" onClick={connect}>
      {isConnected ? shortAddress(address) : "⬡ Connect Wallet"}
    </button>
  );
}
