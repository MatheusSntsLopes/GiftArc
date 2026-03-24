"use client";

import { useRouter } from "next/navigation";
import { ConnectButton } from "./ConnectButton";
import { useArc } from "./ArcProvider";
import { useEffect } from "react";

export function GiftArcLanding() {
  const { isConnected } = useArc();
  const router = useRouter();

  useEffect(() => {
    if (isConnected) router.push("/dashboard");
  }, [isConnected, router]);

  return (
    <>
      <div className="blob b1"></div>
      <div className="blob b2"></div>
      <div className="blob b3"></div>
      <nav>
        <div className="logo">Gift<span>Arc</span></div>
        <ConnectButton />
      </nav>
      <div id="page">
        <div className="pill">⬡ Arc Testnet · NFT Gift Cards</div>
        <h1>Send Style.<br /><span className="outline">Mint Onchain.</span></h1>
        <p className="sub">
          Mint visual gift card NFTs on Arc with real wallet connection and real onchain ownership.
        </p>
        <div className="hero-btns">
          <ConnectButton />
          <button className="btn-ghost" onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}>
            How it Works
          </button>
        </div>
      </div>
      <section className="how" id="how">
        <div className="eyebrow">Arc Flow</div>
        <div className="sec-ttl">Mint a real NFT in three steps</div>
        <div className="steps">
          <div className="step"><div className="step-n">01</div><h3>Connect Wallet</h3><p>Use MetaMask or Rabby and switch to Arc Testnet.</p></div>
          <div className="step"><div className="step-n">02</div><h3>Choose Design</h3><p>Select the design and visual amount for your gift card.</p></div>
          <div className="step"><div className="step-n">03</div><h3>Mint NFT</h3><p>The card is minted onchain and appears in your dashboard.</p></div>
        </div>
      </section>
    </>
  );
}
