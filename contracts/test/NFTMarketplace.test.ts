import { expect } from "chai";
import { ethers } from "hardhat";
import type { NFTMarketplace } from "../typechain-types";

describe("NFTMarketplace", function () {
  let marketplace: NFTMarketplace;
  let listingPrice: bigint;

  beforeEach(async () => {
    const Factory = await ethers.getContractFactory("NFTMarketplace");
    marketplace = (await Factory.deploy()) as unknown as NFTMarketplace;
    await marketplace.waitForDeployment();
    listingPrice = await marketplace.getListingPrice();
  });

  it("should mint NFT and list it for sale", async () => {
    const [, seller] = await ethers.getSigners();
    const price = ethers.parseEther("1");

    await expect(
      marketplace
        .connect(seller)
        .createToken("ipfs://token-1", price, { value: listingPrice })
    ).to.emit(marketplace, "MarketItemCreated");

    const items = await marketplace.fetchMarketItems();
    expect(items.length).to.equal(1);
    expect(items[0].price).to.equal(price);
    expect(items[0].seller).to.equal(seller.address);
    expect(items[0].sold).to.equal(false);

    // Token is escrowed by the marketplace contract.
    const marketplaceAddress = await marketplace.getAddress();
    expect(await marketplace.ownerOf(1)).to.equal(marketplaceAddress);
  });

  it("should allow buying an NFT (transfers ownership and payment)", async () => {
    const [, seller, buyer] = await ethers.getSigners();
    const price = ethers.parseEther("1");

    await marketplace
      .connect(seller)
      .createToken("ipfs://token-1", price, { value: listingPrice });

    const sellerBalanceBefore = await ethers.provider.getBalance(seller.address);

    await expect(
      marketplace.connect(buyer).createMarketSale(1, { value: price })
    ).to.emit(marketplace, "MarketItemSold");

    expect(await marketplace.ownerOf(1)).to.equal(buyer.address);

    const sellerBalanceAfter = await ethers.provider.getBalance(seller.address);
    expect(sellerBalanceAfter - sellerBalanceBefore).to.equal(price);

    const items = await marketplace.fetchMarketItems();
    expect(items.length).to.equal(0);
  });

  it("should fail if buyer sends wrong price", async () => {
    const [, seller, buyer] = await ethers.getSigners();
    const price = ethers.parseEther("1");

    await marketplace
      .connect(seller)
      .createToken("ipfs://token-1", price, { value: listingPrice });

    await expect(
      marketplace
        .connect(buyer)
        .createMarketSale(1, { value: ethers.parseEther("0.5") })
    ).to.be.revertedWith("Please submit the asking price");
  });

  it("should allow reselling NFT", async () => {
    const [, seller, buyer] = await ethers.getSigners();
    const initialPrice = ethers.parseEther("1");
    const resellPrice = ethers.parseEther("2");

    await marketplace
      .connect(seller)
      .createToken("ipfs://token-1", initialPrice, { value: listingPrice });

    await marketplace
      .connect(buyer)
      .createMarketSale(1, { value: initialPrice });

    // Buyer now owns the token; relist.
    await marketplace
      .connect(buyer)
      .resellToken(1, resellPrice, { value: listingPrice });

    const items = await marketplace.fetchMarketItems();
    expect(items.length).to.equal(1);
    expect(items[0].seller).to.equal(buyer.address);
    expect(items[0].price).to.equal(resellPrice);
    expect(items[0].sold).to.equal(false);

    const marketplaceAddress = await marketplace.getAddress();
    expect(await marketplace.ownerOf(1)).to.equal(marketplaceAddress);
  });

  it("should track market items correctly (fetchMarketItems)", async () => {
    const [, seller] = await ethers.getSigners();
    const price = ethers.parseEther("1");

    for (let i = 1; i <= 3; i++) {
      await marketplace
        .connect(seller)
        .createToken(`ipfs://token-${i}`, price, { value: listingPrice });
    }

    const items = await marketplace.fetchMarketItems();
    expect(items.length).to.equal(3);
    expect(items.map((it) => Number(it.tokenId))).to.have.members([1, 2, 3]);
  });

  it("should track owned NFTs (fetchMyNFTs)", async () => {
    const [, seller, buyer] = await ethers.getSigners();
    const price = ethers.parseEther("1");

    await marketplace
      .connect(seller)
      .createToken("ipfs://a", price, { value: listingPrice });
    await marketplace
      .connect(seller)
      .createToken("ipfs://b", price, { value: listingPrice });
    await marketplace
      .connect(seller)
      .createToken("ipfs://c", price, { value: listingPrice });

    await marketplace.connect(buyer).createMarketSale(1, { value: price });
    await marketplace.connect(buyer).createMarketSale(2, { value: price });

    const buyerItems = await marketplace.connect(buyer).fetchMyNFTs();
    expect(buyerItems.length).to.equal(2);
    expect(buyerItems.map((it) => Number(it.tokenId))).to.have.members([1, 2]);

    const sellerListed = await marketplace.connect(seller).fetchItemsListed();
    expect(sellerListed.length).to.equal(1);
    expect(Number(sellerListed[0].tokenId)).to.equal(3);
  });

  it("should let owner update the listing price", async () => {
    const [owner] = await ethers.getSigners();
    const newPrice = ethers.parseEther("0.005");

    await expect(
      marketplace.connect(owner).updateListingPrice(newPrice)
    ).to.emit(marketplace, "ListingPriceUpdated");

    expect(await marketplace.getListingPrice()).to.equal(newPrice);
  });
});
