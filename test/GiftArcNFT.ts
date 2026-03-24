import { expect } from "chai";
import { ethers } from "hardhat";

describe("GiftArcNFT", function () {
  it("mints a gift NFT", async function () {
    const [, user] = await ethers.getSigners();
    const mintFee = ethers.parseEther("0.001");

    const Factory = await ethers.getContractFactory("GiftArcNFT");
    const contract = await Factory.deploy(mintFee);
    await contract.waitForDeployment();

    await expect(
      contract.connect(user).mintGift(
        "LEGENDARY",
        40,
        "Neon Pulse",
        "data:image/svg+xml;base64,PHN2Zy8+",
        "GM",
        { value: mintFee }
      )
    ).to.emit(contract, "GiftMinted");

    expect(await contract.ownerOf(0)).to.equal(user.address);
  });
});
