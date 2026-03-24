"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatEther } from "ethers";
import { useArc } from "./ArcProvider";
import { DESIGNS, Design } from "@/lib/designs";
import { getReadContract, getWriteContract } from "@/lib/contract";
import { parseTokenMetadata, shortAddress } from "@/lib/utils";
import { Toast } from "./Toast";

type OwnedCard = {
  tokenId: number;
  name: string;
  image: string;
  rarity: string;
  amount: string;
};

export function GiftArcDashboard() {
  const { address, provider, isConnected, disconnect } = useArc();
  const router = useRouter();
  const [selected, setSelected] = useState<Design | null>(null);
  const [message, setMessage] = useState("");
  const [mintFee, setMintFee] = useState("0");
  const [cards, setCards] = useState<OwnedCard[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isConnected) router.push("/");
  }, [isConnected, router]);

  useEffect(() => {
    if (!provider || !address) return;
    void loadData(address);
  }, [provider, address]);

  async function loadData(currentAddress: string) {
    if (!provider) return;
    try {
      const contract = getReadContract(provider);
      const fee = await contract.mintFee();
      setMintFee(formatEther(fee));

      const tokenIds: bigint[] = await contract.tokensOf(currentAddress);
      const loaded: OwnedCard[] = [];

      for (const id of tokenIds) {
        const tokenId = Number(id);
        const tokenURI = await contract.tokenURI(tokenId);
        const meta = parseTokenMetadata(tokenURI);
        if (meta) {
          const rarityAttr = meta.attributes.find((a: any) => a.trait_type === "Rarity");
          const amountAttr = meta.attributes.find((a: any) => a.trait_type === "Visual Amount");
          loaded.push({
            tokenId,
            name: meta.name,
            image: meta.image,
            rarity: rarityAttr?.value || "—",
            amount: String(amountAttr?.value || "0")
          });
        }
      }

      setCards(loaded.reverse());
    } catch (err) {
      console.error(err);
      setToast("Failed to load dashboard data");
      setTimeout(() => setToast(null), 2400);
    }
  }

  async function doMint() {
    if (!provider || !selected) return;
    try {
      setBusy(true);
      const contract = await getWriteContract(provider);
      const fee = await contract.mintFee();
      const tx = await contract.mintGift(
        selected.rarity,
        selected.amount,
        selected.id,
        selected.imageURI,
        message,
        { value: fee }
      );
      setToast("Mint transaction sent...");
      await tx.wait();
      setToast("Gift card minted successfully");
      setSelected(null);
      setMessage("");
      if (address) await loadData(address);
      setTimeout(() => setToast(null), 2800);
    } catch (err) {
      console.error(err);
      setToast("Mint failed");
      setTimeout(() => setToast(null), 2400);
    } finally {
      setBusy(false);
    }
  }

  const short = useMemo(() => shortAddress(address), [address]);

  return (
    <>
      <div className="blob b1"></div>
      <div className="blob b2"></div>
      <nav>
        <div className="logo">Gift<span>Arc</span></div>
        <div className="nav-right">
          <div className="wallet-badge"><div className="wdot"></div><span>{short}</span></div>
          <button className="btn-logout" onClick={() => { disconnect(); router.push("/"); }}>Disconnect</button>
        </div>
      </nav>

      <main>
        <div className="dash-greet">Welcome back, <span style={{ color: "var(--accent)" }}>{short}</span> 👋</div>

        <div className="stats">
          <div className="stat"><div className="slbl">⛽ Mint Fee</div><div className="sval">{mintFee}</div><div className="shint">Paid in Arc gas token</div></div>
          <div className="stat"><div className="slbl">🎁 Active Gifts</div><div className="sval">{cards.length}</div><div className="shint">Cards in wallet</div></div>
          <div className="stat"><div className="slbl">🖼 NFT Type</div><div className="sval">ERC-721</div><div className="shint">Minted on Arc</div></div>
          <div className="mint-cta">
            <div><div className="slbl">✦ New Gift</div><div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>Mint to your own wallet.</div></div>
            <button className="btn-mint" onClick={() => setSelected(DESIGNS[0])}>+ Mint Gift Card</button>
          </div>
        </div>

        {cards.length === 0 ? (
          <div className="empty">
            <div className="eico">🎁</div>
            <h3>No gift cards yet</h3>
            <p>Mint your first NFT gift card on Arc.</p>
            <button className="btn-mint" style={{ width: "auto", padding: "0.6rem 1.5rem" }} onClick={() => setSelected(DESIGNS[0])}>Create First Gift</button>
          </div>
        ) : (
          <>
            <div className="designs-lbl">My Gift Cards</div>
            <div className="dgrid">
              {cards.map((card) => (
                <div className="dcard" key={card.tokenId}>
                  <div className="dimg"><img src={card.image} alt={card.name} /><div className="dbadge">{card.rarity}</div></div>
                  <div className="dbody">
                    <div className="dname">{card.name}</div>
                    <div className="dprice">Visual Amount: ${card.amount}</div>
                    <button className="btn-dm" style={{ background: "var(--accent2)" }}>Owned</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="designs-lbl">Choose a Design</div>
        <div className="dgrid">
          {DESIGNS.map((design) => (
            <div className="dcard" key={design.id} onClick={() => setSelected(design)}>
              <div className="dimg"><img src={design.imageURI} alt={design.id} /><div className="dbadge">{design.rarity}</div></div>
              <div className="dbody">
                <div className="dname">{design.id}</div>
                <div className="dprice">Visual Amount: ${design.amount}</div>
                <button className="btn-dm" style={{ background: design.color }}>Mint</button>
              </div>
            </div>
          ))}
        </div>
      </main>

      <div className={`overlay ${selected ? "open" : ""}`}>
        <div className="mmodal">
          <div className="mhdr"><h3>🎁 Mint Gift Card</h3><div className="xbtn" onClick={() => setSelected(null)}>✕</div></div>
          <div className="field"><label>Design & Rarity</label><input className="minp" readOnly value={selected ? `${selected.id} · ${selected.rarity}` : ""} /></div>
          <div className="field"><label>Visual Amount</label><input className="minp" readOnly value={selected ? `$${selected.amount}` : ""} /></div>
          <div className="field"><label>Message <span style={{ color: "var(--muted)" }}>(optional)</span></label><input className="minp" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Happy Birthday!" /></div>
          <div className="mbtns">
            <button className="btn-cx" onClick={() => setSelected(null)}>Cancel</button>
            <button className="btn-ok" disabled={busy || !selected} onClick={doMint}>{busy ? "Minting..." : "Confirm Mint"}</button>
          </div>
        </div>
      </div>

      <Toast message={toast} />
    </>
  );
}
