export function shortAddress(address?: string | null) {
  if (!address) return "—";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function parseTokenMetadata(tokenURI: string) {
  if (!tokenURI.startsWith("data:application/json;base64,")) return null;
  const raw = tokenURI.replace("data:application/json;base64,", "");
  const json = JSON.parse(window.atob(raw));
  return json;
}
