import hre from "hardhat";
import { expect } from "chai";
import { MyToken } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

const mintingAmount = 100n;
const decimals = 18n;

describe("My Token", () => {
  let myTokenC: MyToken;
  let signers: HardhatEthersSigner[];

  beforeEach(async () => {
    signers = await hre.ethers.getSigners();
    myTokenC = await hre.ethers.deployContract("MyToken", [
      "MyToken",
      "MT",
      decimals,
      mintingAmount,
    ]);
  });

  describe("TransferFrom", () => {
    it("should emit Approval event", async () => {
      const signer1 = signers[1];
      await expect(
        myTokenC.approve(signer1.address, hre.ethers.parseUnits("10", decimals))
      )
        .to.emit(myTokenC, "Approval")
        .withArgs(
          signers[0].address,
          signer1.address,
          hre.ethers.parseUnits("10", decimals)
        );
    });

    it("should be reverted with insufficient allowance error", async () => {
      const signer0 = signers[0];
      const signer1 = signers[1];
      await expect(
        myTokenC
          .connect(signer1)
          .transferFrom(
            signer0.address,
            signer1.address,
            hre.ethers.parseUnits("1", decimals)
          )
      ).to.be.revertedWith("insufficient allowance");
    });

    
    it("should allow signer1 to transfer signer0's MT tokens using approve and transferFrom", async () => {
      const signer0 = signers[0];
      const signer1 = signers[1];
      const amount = hre.ethers.parseUnits("1", decimals);

      
      await myTokenC.connect(signer0).approve(signer1.address, amount);

      
      await myTokenC
        .connect(signer1)
        .transferFrom(signer0.address, signer1.address, amount);

      
      expect(await myTokenC.balanceOf(signer1.address)).to.equal(amount);
      expect(await myTokenC.balanceOf(signer0.address)).to.equal(
        hre.ethers.parseUnits((mintingAmount - 1n).toString(), decimals)
      );
    });
  });
});

