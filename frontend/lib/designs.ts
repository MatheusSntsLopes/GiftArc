export type Design = {
  id: string;
  rarity: string;
  amount: number;
  imageURI: string;
  color: string;
};

const svgCard = (title: string, amount: number, accent: string) => {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <defs>
      <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stop-color="#08080f" />
        <stop offset="100%" stop-color="${accent}" />
      </linearGradient>
    </defs>
    <rect width="800" height="800" rx="40" fill="url(#g)"/>
    <circle cx="650" cy="150" r="120" fill="rgba(255,255,255,0.08)"/>
    <text x="70" y="130" fill="#00e5a0" font-size="42" font-family="Arial">GiftArc</text>
    <text x="70" y="360" fill="#ffffff" font-size="72" font-family="Arial" font-weight="bold">${title}</text>
    <text x="70" y="470" fill="#d8d8e8" font-size="42" font-family="Arial">Visual Amount</text>
    <text x="70" y="560" fill="#ffffff" font-size="92" font-family="Arial" font-weight="bold">$${amount}</text>
    <text x="70" y="700" fill="#d8d8e8" font-size="28" font-family="Arial">Arc Testnet NFT Gift Card</text>
  </svg>`;

  const base64 = typeof window === "undefined"
    ? Buffer.from(svg).toString("base64")
    : window.btoa(svg);

  return `data:image/svg+xml;base64,${base64}`;
};

export const DESIGNS: Design[] = [
  { id: "neon-pulse", rarity: "COMMON", amount: 10, imageURI: svgCard("Neon Pulse", 10, "#00b8ff"), color: "#00b8ff" },
  { id: "emerald-core", rarity: "RARE", amount: 25, imageURI: svgCard("Emerald Core", 25, "#00e5a0"), color: "#00e5a0" },
  { id: "violet-singularity", rarity: "LEGENDARY", amount: 40, imageURI: svgCard("Violet Singularity", 40, "#7c3aed"), color: "#7c3aed" }
];
