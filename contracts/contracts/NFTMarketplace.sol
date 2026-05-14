// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/utils/Address.sol";

/// @title NFT Marketplace
/// @notice Mint, list, buy and resell ERC-721 NFTs with a flat platform listing fee.
/// @dev Uses OpenZeppelin v5 (Ownable takes initialOwner). NFTs are escrowed by the
///      contract while listed: ownership is transferred to address(this) and back to
///      the buyer on sale.
contract NFTMarketplace is ERC721URIStorage, Ownable, ReentrancyGuard {
    using Strings for uint256;
    using Address for address payable;

    // ---------------------------------------------------------------------
    // Storage
    // ---------------------------------------------------------------------

    /// @dev Monotonic token id counter (replaces the deprecated Counters lib).
    uint256 private _tokenIds;

    /// @dev Number of items that have been sold at least once.
    uint256 private _itemsSold;

    /// @notice Flat fee paid to the platform owner on every list/relist.
    uint256 public listingPrice = 0.001 ether;

    struct MarketItem {
        uint256 tokenId;
        address payable seller;
        address payable owner;
        uint256 price;
        bool sold;
    }

    /// @notice tokenId => current market item record.
    mapping(uint256 => MarketItem) public idToMarketItem;

    // ---------------------------------------------------------------------
    // Events
    // ---------------------------------------------------------------------

    event MarketItemCreated(
        uint256 indexed tokenId,
        address seller,
        address owner,
        uint256 price,
        bool sold
    );

    event MarketItemSold(
        uint256 indexed tokenId,
        address indexed seller,
        address indexed buyer,
        uint256 price
    );

    event ListingPriceUpdated(uint256 oldPrice, uint256 newPrice);

    // ---------------------------------------------------------------------
    // Constructor
    // ---------------------------------------------------------------------

    constructor()
        ERC721("NFT Marketplace Token", "NFTM")
        Ownable(msg.sender)
    {}

    // ---------------------------------------------------------------------
    // Admin
    // ---------------------------------------------------------------------

    /// @notice Update the platform listing fee. Only callable by the owner.
    function updateListingPrice(uint256 _listingPrice) external onlyOwner {
        uint256 old = listingPrice;
        listingPrice = _listingPrice;
        emit ListingPriceUpdated(old, _listingPrice);
    }

    /// @notice Returns the current listing price (helper for the frontend).
    function getListingPrice() external view returns (uint256) {
        return listingPrice;
    }

    // ---------------------------------------------------------------------
    // Mint + List
    // ---------------------------------------------------------------------

    /// @notice Mint a new token, set its tokenURI and immediately list it for sale.
    /// @param tokenURI Metadata URI (typically ipfs://...).
    /// @param price   Sale price in wei. Must be > 0.
    /// @return newTokenId The id of the freshly minted token.
    function createToken(string memory tokenURI, uint256 price)
        external
        payable
        nonReentrant
        returns (uint256)
    {
        _tokenIds += 1;
        uint256 newTokenId = _tokenIds;

        _safeMint(msg.sender, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        _createMarketItem(newTokenId, price);

        return newTokenId;
    }

    /// @dev Shared list-an-item flow used by createToken and resellToken.
    function _createMarketItem(uint256 tokenId, uint256 price) private {
        require(price > 0, "Price must be > 0");
        require(msg.value == listingPrice, "Must send listing price");

        idToMarketItem[tokenId] = MarketItem({
            tokenId: tokenId,
            seller: payable(msg.sender),
            owner: payable(address(this)),
            price: price,
            sold: false
        });

        // Escrow the NFT in the marketplace.
        _transfer(msg.sender, address(this), tokenId);

        // Forward listing fee to the platform owner immediately.
        payable(owner()).sendValue(msg.value);

        emit MarketItemCreated(tokenId, msg.sender, address(this), price, false);
    }

    /// @notice Relist an NFT you already own. Caller must send `listingPrice`.
    function resellToken(uint256 tokenId, uint256 price)
        external
        payable
        nonReentrant
    {
        require(
            idToMarketItem[tokenId].owner == msg.sender,
            "Only item owner can resell"
        );
        require(price > 0, "Price must be > 0");
        require(msg.value == listingPrice, "Must send listing price");

        MarketItem storage item = idToMarketItem[tokenId];
        item.sold = false;
        item.price = price;
        item.seller = payable(msg.sender);
        item.owner = payable(address(this));

        if (_itemsSold > 0) {
            _itemsSold -= 1;
        }

        _transfer(msg.sender, address(this), tokenId);

        payable(owner()).sendValue(msg.value);

        emit MarketItemCreated(tokenId, msg.sender, address(this), price, false);
    }

    // ---------------------------------------------------------------------
    // Buy
    // ---------------------------------------------------------------------

    /// @notice Purchase a listed NFT. Buyer sends exactly the listed price.
    function createMarketSale(uint256 tokenId) external payable nonReentrant {
        MarketItem storage item = idToMarketItem[tokenId];
        require(!item.sold, "Item already sold");
        require(msg.value == item.price, "Please submit the asking price");
        require(item.seller != address(0), "Item does not exist");

        address payable seller = item.seller;
        uint256 price = item.price;

        item.owner = payable(msg.sender);
        item.sold = true;
        item.seller = payable(address(0));
        _itemsSold += 1;

        _transfer(address(this), msg.sender, tokenId);

        // Forward proceeds to the seller. Listing fee was already collected on listing.
        seller.sendValue(price);

        emit MarketItemSold(tokenId, seller, msg.sender, price);
    }

    // ---------------------------------------------------------------------
    // Views
    // ---------------------------------------------------------------------

    /// @notice Return every currently-listed (unsold) market item.
    function fetchMarketItems() external view returns (MarketItem[] memory) {
        uint256 itemCount = _tokenIds;
        uint256 unsoldItemCount = _tokenIds - _itemsSold;
        uint256 currentIndex;

        MarketItem[] memory items = new MarketItem[](unsoldItemCount);
        for (uint256 i = 1; i <= itemCount; i++) {
            if (idToMarketItem[i].owner == address(this)) {
                items[currentIndex] = idToMarketItem[i];
                currentIndex += 1;
            }
        }
        return items;
    }

    /// @notice Return all NFTs owned by the caller.
    function fetchMyNFTs() external view returns (MarketItem[] memory) {
        uint256 totalItemCount = _tokenIds;
        uint256 itemCount;

        for (uint256 i = 1; i <= totalItemCount; i++) {
            if (idToMarketItem[i].owner == msg.sender) {
                itemCount += 1;
            }
        }

        MarketItem[] memory items = new MarketItem[](itemCount);
        uint256 currentIndex;
        for (uint256 i = 1; i <= totalItemCount; i++) {
            if (idToMarketItem[i].owner == msg.sender) {
                items[currentIndex] = idToMarketItem[i];
                currentIndex += 1;
            }
        }
        return items;
    }

    /// @notice Return all NFTs the caller has listed for sale (escrowed in the contract).
    function fetchItemsListed() external view returns (MarketItem[] memory) {
        uint256 totalItemCount = _tokenIds;
        uint256 itemCount;

        for (uint256 i = 1; i <= totalItemCount; i++) {
            if (idToMarketItem[i].seller == msg.sender) {
                itemCount += 1;
            }
        }

        MarketItem[] memory items = new MarketItem[](itemCount);
        uint256 currentIndex;
        for (uint256 i = 1; i <= totalItemCount; i++) {
            if (idToMarketItem[i].seller == msg.sender) {
                items[currentIndex] = idToMarketItem[i];
                currentIndex += 1;
            }
        }
        return items;
    }

    /// @notice Total number of tokens minted so far.
    function totalSupply() external view returns (uint256) {
        return _tokenIds;
    }

    /// @notice Total number of items currently sold.
    function itemsSold() external view returns (uint256) {
        return _itemsSold;
    }
}
