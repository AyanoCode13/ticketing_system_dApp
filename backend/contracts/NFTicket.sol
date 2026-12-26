// SPDX-License-Identifier: MIT
// Compatible with OpenZeppelin Contracts ^5.0.0
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract NFTicket is ERC721, ERC721Enumerable, ERC721URIStorage, Ownable {
    using Strings for uint256;

    uint256 private nextEvent_id;
    uint256 private nftSupply;

    struct ListedEvent {
        uint256 id;
        string _name;
        uint256 price;
        string _date;
        string _time;
        string _location;
        uint256 tickets; // Remaining tickets available for sale
        uint256 maxTickets; // The maximum number of tickets that can be sold
    }

    struct Ticket {
        uint256 eventId;
        uint256 seat;
    }

    struct OwnedTicket {
        uint256 tokenId;
        uint256 eventId;
        uint256 seat;
        string uri;
    }

    mapping(uint256 => ListedEvent) private listedEvents;
    mapping(uint256 => mapping(uint256 => address)) public seatTaken;
    mapping(uint256 => uint256[]) private seatsTaken;
    mapping(uint256 => mapping(address => bool)) public hasPurchased;
    mapping(uint256 => Ticket) private ticketByTokenId;

    event EventCreated(
        uint256 indexed eventId,
        string name,
        uint256 price,
        string date,
        string time,
        string location,
        uint256 maxTickets
    );
    event TicketPurchased(
        uint256 indexed eventId,
        uint256 indexed tokenId,
        address indexed buyer,
        uint256 seat,
        uint256 price
    );

    constructor(string memory name, string memory symbol, address owner)
        ERC721(name, symbol)
        Ownable(owner)
    {}

    function createEvent(
        string memory _name,
        uint256 _price,
        string memory _date,
        string memory _time,
        string memory _location,
        uint256 _maxTickets
    ) public onlyOwner {
        listedEvents[nextEvent_id] = ListedEvent(
            nextEvent_id,
            _name,
            _price,
            _date,
            _time,
            _location,
            _maxTickets,
            _maxTickets
        );
        emit EventCreated(nextEvent_id, _name, _price, _date, _time, _location, _maxTickets);
        nextEvent_id++;
    }

    function buyTicket(
        uint256 _id,
        uint256 _seat,
        string memory metadataUri
    ) public payable returns (uint256) {
        require(_id < nextEvent_id, "Event does not exist");

        ListedEvent storage listedEvent = listedEvents[_id];
        require(listedEvent.tickets > 0, "Sold out");
        require(msg.value >= listedEvent.price, "Insufficient funds");
        require(_seat < listedEvent.maxTickets, "Seat does not exist");
        require(seatTaken[_id][_seat] == address(0), "Seat is taken");

        uint256 price = listedEvent.price;

        hasPurchased[_id][msg.sender] = true;
        seatTaken[_id][_seat] = msg.sender;
        seatsTaken[_id].push(_seat);
        listedEvent.tickets--;

        nftSupply++;
        uint256 tokenId = nftSupply;
        ticketByTokenId[tokenId] = Ticket(_id, _seat);

        _safeMint(msg.sender, tokenId);
        string memory normalizedUri = _normalizeMetadataUri(metadataUri);
        if (bytes(normalizedUri).length > 0) {
            _setTokenURI(tokenId, normalizedUri);
        }

        emit TicketPurchased(_id, tokenId, msg.sender, _seat, price);

        uint256 refund = msg.value - price;
        if (refund > 0) {
            (bool refunded, ) = payable(msg.sender).call{value: refund}("");
            require(refunded, "Refund failed");
        }

        return tokenId;
    }

    function withdrawFunds() public onlyOwner {
        uint256 amount = address(this).balance;
        require(amount > 0, "No funds to withdraw");
        (bool sent, ) = payable(owner()).call{value: amount}("");
        require(sent, "Withdraw failed");
    }

    function getSeatsTaken(uint256 _id) public view returns (uint256[] memory) {
        require(_id < nextEvent_id, "Event does not exist");
        return seatsTaken[_id];
    }

    function viewEvent(uint256 _id) public view returns (ListedEvent memory) {
        require(_id < nextEvent_id, "Event does not exist");
        return listedEvents[_id];
    }

    function viewAllEvents() public view returns (ListedEvent[] memory) {
        ListedEvent[] memory events = new ListedEvent[](nextEvent_id);
        for (uint256 i = 0; i < nextEvent_id; i++) {
            events[i] = listedEvents[i];
        }
        return events;
    }

    function totalEvents() public view returns (uint256) {
        return nextEvent_id;
    }

    function getTicket(uint256 tokenId) public view returns (uint256 eventId, uint256 seat) {
        _requireOwned(tokenId);
        Ticket storage ticket = ticketByTokenId[tokenId];
        return (ticket.eventId, ticket.seat);
    }

    function ticketsOfOwner(address owner) public view returns (OwnedTicket[] memory) {
        uint256 count = balanceOf(owner);
        OwnedTicket[] memory owned = new OwnedTicket[](count);
        for (uint256 i = 0; i < count; i++) {
            uint256 tokenId = tokenOfOwnerByIndex(owner, i);
            Ticket storage ticket = ticketByTokenId[tokenId];
            owned[i] = OwnedTicket(tokenId, ticket.eventId, ticket.seat, tokenURI(tokenId));
        }
        return owned;
    }

    function tokenURI(
        uint256 tokenId
    ) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        _requireOwned(tokenId);
        string memory storedUri = super.tokenURI(tokenId);
        if (bytes(storedUri).length > 0) {
            return storedUri;
        }
        return _onChainTokenURI(tokenId);
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC721, ERC721Enumerable, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override(ERC721, ERC721Enumerable) returns (address) {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(
        address account,
        uint128 value
    ) internal override(ERC721, ERC721Enumerable) {
        super._increaseBalance(account, value);
    }

    function _normalizeMetadataUri(string memory metadataUri) private pure returns (string memory) {
        bytes memory raw = bytes(metadataUri);
        if (raw.length == 0) {
            return "";
        }
        if (
            _startsWith(raw, "ipfs://") ||
            _startsWith(raw, "https://") ||
            _startsWith(raw, "http://") ||
            _startsWith(raw, "data:")
        ) {
            return metadataUri;
        }
        return string.concat("ipfs://", metadataUri);
    }

    function _startsWith(bytes memory value, string memory prefix) private pure returns (bool) {
        bytes memory prefixBytes = bytes(prefix);
        if (value.length < prefixBytes.length) {
            return false;
        }
        for (uint256 i = 0; i < prefixBytes.length; i++) {
            if (value[i] != prefixBytes[i]) {
                return false;
            }
        }
        return true;
    }

    function _onChainTokenURI(uint256 tokenId) private view returns (string memory) {
        Ticket storage ticket = ticketByTokenId[tokenId];
        ListedEvent storage listedEvent = listedEvents[ticket.eventId];
        return
            string.concat(
                "data:application/json;utf8,{",
                '"name":"',
                _escapeJson(listedEvent._name),
                " #",
                ticket.seat.toString(),
                '",',
                '"description":"NFT ticket for ',
                _escapeJson(listedEvent._name),
                '",',
                '"attributes":[',
                '{"trait_type":"Event","value":"',
                _escapeJson(listedEvent._name),
                '"},',
                '{"trait_type":"Seat","value":"',
                ticket.seat.toString(),
                '"},',
                '{"trait_type":"Date","value":"',
                _escapeJson(listedEvent._date),
                '"},',
                '{"trait_type":"Time","value":"',
                _escapeJson(listedEvent._time),
                '"},',
                '{"trait_type":"Location","value":"',
                _escapeJson(listedEvent._location),
                '"}',
                "]}"
            );
    }

    function _escapeJson(string memory value) private pure returns (string memory) {
        bytes memory input = bytes(value);
        uint256 extra;
        for (uint256 i = 0; i < input.length; i++) {
            if (input[i] == '"' || input[i] == "\\") {
                extra++;
            }
        }
        if (extra == 0) {
            return value;
        }

        bytes memory output = new bytes(input.length + extra);
        uint256 j;
        for (uint256 i = 0; i < input.length; i++) {
            if (input[i] == '"' || input[i] == "\\") {
                output[j] = "\\";
                j++;
            }
            output[j] = input[i];
            j++;
        }
        return string(output);
    }
}
