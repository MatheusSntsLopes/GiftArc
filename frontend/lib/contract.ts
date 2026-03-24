import { BrowserProvider, Contract } from "ethers";

export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";

export const GIFT_ARC_ABI = [
  "function mintFee() view returns (uint256)",
  "function mintGift(string rarity,uint256 visualAmount,string designName,string imageURI,string message) payable returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function tokensOf(address owner) view returns (uint256[] memory)",
  "function gifts(uint256 tokenId) view returns (string rarity, uint256 visualAmount, string designName, string message, uint256 mintedAt)"
];

export function getReadContract(provider: BrowserProvider) {
  return new Contract(CONTRACT_ADDRESS, GIFT_ARC_ABI, provider);
}

export async function getWriteContract(provider: BrowserProvider) {
  const signer = await provider.getSigner();
  return new Contract(CONTRACT_ADDRESS, GIFT_ARC_ABI, signer);
}
