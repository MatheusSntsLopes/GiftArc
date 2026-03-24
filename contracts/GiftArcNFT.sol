// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract GiftArcNFT is ERC721URIStorage, Ownable {
    using Strings for uint256;

    uint256 public nextTokenId;
    uint256 public mintFee;

    struct GiftMeta {
        string rarity;
        uint256 visualAmount;
        string designName;
        string message;
        uint256 mintedAt;
    }

    mapping(uint256 => GiftMeta) public gifts;

    event GiftMinted(
        address indexed minter,
        uint256 indexed tokenId,
        string rarity,
        uint256 visualAmount,
        string designName
    );

    constructor(uint256 _mintFee) ERC721("GiftArc", "GARC") {
        mintFee = _mintFee;
    }

    function setMintFee(uint256 _mintFee) external onlyOwner {
        mintFee = _mintFee;
    }

    function mintGift(
        string calldata rarity,
        uint256 visualAmount,
        string calldata designName,
        string calldata imageURI,
        string calldata message
    ) external payable returns (uint256) {
        require(bytes(rarity).length > 0, "rarity required");
        require(bytes(designName).length > 0, "design required");
        require(bytes(imageURI).length > 0, "image required");
        require(msg.value >= mintFee, "insufficient mint fee");

        uint256 tokenId = nextTokenId;
        nextTokenId += 1;

        _safeMint(msg.sender, tokenId);

        gifts[tokenId] = GiftMeta({
            rarity: rarity,
            visualAmount: visualAmount,
            designName: designName,
            message: message,
            mintedAt: block.timestamp
        });

        string memory json = string(
            abi.encodePacked(
                '{',
                    '"name":"GiftArc #', tokenId.toString(), '",',
                    '"description":"USDC-inspired onchain gift card NFT for Arc.",',
                    '"image":"', imageURI, '",',
                    '"attributes":[',
                        '{"trait_type":"Rarity","value":"', rarity, '"},',
                        '{"trait_type":"Visual Amount","value":"', visualAmount.toString(), '"},',
                        '{"trait_type":"Design","value":"', designName, '"},',
                        '{"trait_type":"Message","value":"', message, '"}',
                    ']'
                '}'
            )
        );

        string memory encoded = _base64(bytes(json));
        _setTokenURI(tokenId, string(abi.encodePacked("data:application/json;base64,", encoded)));

        emit GiftMinted(msg.sender, tokenId, rarity, visualAmount, designName);
        return tokenId;
    }

    function tokensOf(address owner_) external view returns (uint256[] memory) {
        uint256 balance = balanceOf(owner_);
        uint256[] memory ids = new uint256[](balance);
        uint256 count = 0;

        for (uint256 i = 0; i < nextTokenId; i++) {
            if (_ownerOf(i) == owner_) {
                ids[count] = i;
                count++;
            }
        }

        return ids;
    }

    function withdraw(address payable to) external onlyOwner {
        require(to != address(0), "bad recipient");
        to.transfer(address(this).balance);
    }

    function _base64(bytes memory data) internal pure returns (string memory) {
        if (data.length == 0) return "";

        string memory TABLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        uint256 encodedLen = 4 * ((data.length + 2) / 3);
        string memory result = new string(encodedLen + 32);

        assembly {
            mstore(result, encodedLen)
            let tablePtr := add(TABLE, 1)
            let dataPtr := data
            let endPtr := add(dataPtr, mload(data))
            let resultPtr := add(result, 32)

            for {} lt(dataPtr, endPtr) {}
            {
                dataPtr := add(dataPtr, 3)
                let input := mload(dataPtr)

                mstore8(resultPtr, mload(add(tablePtr, and(shr(18, input), 0x3F))))
                resultPtr := add(resultPtr, 1)
                mstore8(resultPtr, mload(add(tablePtr, and(shr(12, input), 0x3F))))
                resultPtr := add(resultPtr, 1)
                mstore8(resultPtr, mload(add(tablePtr, and(shr(6, input), 0x3F))))
                resultPtr := add(resultPtr, 1)
                mstore8(resultPtr, mload(add(tablePtr, and(input, 0x3F))))
                resultPtr := add(resultPtr, 1)
            }

            switch mod(mload(data), 3)
            case 1 {
                mstore(sub(resultPtr, 2), shl(240, 0x3d3d))
            }
            case 2 {
                mstore(sub(resultPtr, 1), shl(248, 0x3d))
            }
        }

        return result;
    }
}
