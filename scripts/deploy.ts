import { ethers } from "hardhat";

async function main() {
  const mintFee = ethers.parseEther("0.001");

  const GiftArcNFT = await ethers.getContractFactory("GiftArcNFT");
  const contract = await GiftArcNFT.deploy(mintFee);
  await contract.waitForDeployment();

  console.log("GiftArcNFT deployed to:", await contract.getAddress());
  console.log("Mint fee:", mintFee.toString());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
