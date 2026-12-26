import { expect } from "chai";
import { ethers } from "hardhat";
import { NFTicket } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

const NAME = "NFTicket";
const SYMBOL = "NFTK";
const METADATA_URI = "ipfs://ticket-metadata";
const TICKET_PRICE = ethers.parseUnits("1", "ether");
const SECOND_EVENT_PRICE = ethers.parseUnits("0.5", "ether");

describe("NFTicket", function () {
  let nft: NFTicket;
  let deployer: HardhatEthersSigner;
  let customer: HardhatEthersSigner;
  let other: HardhatEthersSigner;

  beforeEach(async () => {
    const [owner, addr1, addr2] = await ethers.getSigners();
    deployer = owner;
    customer = addr1;
    other = addr2;

    const NFTicketFactory = await ethers.getContractFactory("NFTicket");
    nft = (await NFTicketFactory.deploy(NAME, SYMBOL, owner.address)) as unknown as NFTicket;
    await nft.waitForDeployment();

    const transaction = await nft.connect(owner).createEvent(
      "Flow Concert",
      TICKET_PRICE,
      "2025-12-12",
      "10:00PM CST",
      "Tokyo, JPN",
      100
    );
    const transaction2 = await nft.connect(owner).createEvent(
      "Wrestlemania",
      SECOND_EVENT_PRICE,
      "2024-10-18",
      "10:00PM CST",
      "New York, USA",
      200
    );
    await transaction.wait();
    await transaction2.wait();
  });

  describe("Deployment", function () {
    it("Should return the right name and symbol", async function () {
      expect(await nft.name()).to.equal(NAME);
      expect(await nft.symbol()).to.equal(SYMBOL);
    });

    it("Should set the constructor owner", async function () {
      expect(await nft.owner()).to.equal(deployer.address);
    });
  });

  describe("Event Creation", function () {
    it("check if the total tickets has been increased", async function () {
      expect(await nft.totalEvents()).to.equal(2);
    });

    it("emits EventCreated", async function () {
      await expect(
        nft
          .connect(deployer)
          .createEvent("Encore", TICKET_PRICE, "2026-01-01", "8:00PM CST", "Osaka, JPN", 50)
      )
        .to.emit(nft, "EventCreated")
        .withArgs(2, "Encore", TICKET_PRICE, "2026-01-01", "8:00PM CST", "Osaka, JPN", 50);
    });

    it("rejects event creation from a non-owner", async function () {
      await expect(
        nft
          .connect(customer)
          .createEvent("Encore", TICKET_PRICE, "2026-01-01", "8:00PM CST", "Osaka, JPN", 50)
      ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    });
  });

  describe("Event View", function () {
    it("returns all the events", async function () {
      const events = await nft.viewAllEvents();
      expect(events.length).to.equal(2);
    });

    it("returns the event details", async function () {
      const event = await nft.viewEvent(0);
      expect(event._name).to.equal("Flow Concert");
      expect(event.price).to.equal(TICKET_PRICE);
      expect(event._date).to.equal("2025-12-12");
      expect(event._time).to.equal("10:00PM CST");
      expect(event._location).to.equal("Tokyo, JPN");
      expect(event.tickets).to.equal(100);
      expect(event.maxTickets).to.equal(100);

      const event2 = await nft.viewEvent(1);
      expect(event2._name).to.equal("Wrestlemania");
      expect(event2.price).to.equal(SECOND_EVENT_PRICE);
      expect(event2._date).to.equal("2024-10-18");
      expect(event2._time).to.equal("10:00PM CST");
      expect(event2._location).to.equal("New York, USA");
      expect(event2.tickets).to.equal(200);
      expect(event2.maxTickets).to.equal(200);
    });

    it("rejects an invalid event id", async function () {
      await expect(nft.viewEvent(2)).to.be.revertedWith("Event does not exist");
      await expect(nft.getSeatsTaken(99)).to.be.revertedWith("Event does not exist");
    });
  });

  describe("Purchase Ticket", function () {
    const ID = 0;
    const SEAT = 80;

    beforeEach(async () => {
      const transaction = await nft
        .connect(customer)
        .buyTicket(ID, SEAT, METADATA_URI, { value: TICKET_PRICE });
      await transaction.wait();
    });

    it("Updates the number of the tickets available", async () => {
      const listedEvent = await nft.viewEvent(0);
      expect(listedEvent.tickets).to.equal(99);
    });

    it("Updated the purchase status", async () => {
      const status = await nft.hasPurchased(ID, customer.address);
      expect(status).to.be.equal(true);
    });

    it("Updates the seat status", async () => {
      const seat_owner = await nft.seatTaken(ID, SEAT);
      expect(seat_owner).to.equal(customer.address);
    });

    it("Updates the global seat status", async () => {
      const seats = await nft.getSeatsTaken(ID);
      expect(seats.length).to.equal(1);
      expect(seats[0]).to.equal(SEAT);
    });

    it("Updated the contract balance", async function () {
      const contractBalance = await ethers.provider.getBalance(await nft.getAddress());
      expect(contractBalance).to.equal(TICKET_PRICE);
    });

    it("mints an enumerable ticket and stores event and seat", async function () {
      expect(await nft.ownerOf(1)).to.equal(customer.address);
      expect(await nft.balanceOf(customer.address)).to.equal(1);
      expect(await nft.totalSupply()).to.equal(1);

      const ticket = await nft.getTicket(1);
      expect(ticket.eventId).to.equal(ID);
      expect(ticket.seat).to.equal(SEAT);

      const owned = await nft.ticketsOfOwner(customer.address);
      expect(owned.length).to.equal(1);
      expect(owned[0].tokenId).to.equal(1);
      expect(owned[0].eventId).to.equal(ID);
      expect(owned[0].seat).to.equal(SEAT);
      expect(owned[0].uri).to.equal(METADATA_URI);
    });

    it("emits TicketPurchased", async function () {
      await expect(
        nft.connect(other).buyTicket(ID, 81, METADATA_URI, { value: TICKET_PRICE })
      )
        .to.emit(nft, "TicketPurchased")
        .withArgs(ID, 2, other.address, 81, TICKET_PRICE);
    });

    it("keeps hasPurchased true after a second ticket", async function () {
      await nft.connect(customer).buyTicket(ID, 81, METADATA_URI, { value: TICKET_PRICE });
      expect(await nft.hasPurchased(ID, customer.address)).to.equal(true);
      expect(await nft.balanceOf(customer.address)).to.equal(2);
    });
  });

  describe("Purchase failures and refunds", function () {
    it("rejects an invalid event id", async function () {
      await expect(
        nft.connect(customer).buyTicket(2, 0, METADATA_URI, { value: TICKET_PRICE })
      ).to.be.revertedWith("Event does not exist");
    });

    it("rejects a taken seat", async function () {
      await nft.connect(customer).buyTicket(0, 80, METADATA_URI, { value: TICKET_PRICE });
      await expect(
        nft.connect(other).buyTicket(0, 80, METADATA_URI, { value: TICKET_PRICE })
      ).to.be.revertedWith("Seat is taken");
    });

    it("rejects a purchase when the event is sold out", async function () {
      await nft
        .connect(deployer)
        .createEvent("Tiny Show", TICKET_PRICE, "2026-02-02", "7:00PM CST", "Kyoto, JPN", 1);
      await nft.connect(customer).buyTicket(2, 0, METADATA_URI, { value: TICKET_PRICE });

      await expect(
        nft.connect(other).buyTicket(2, 0, METADATA_URI, { value: TICKET_PRICE })
      ).to.be.revertedWith("Sold out");
    });

    it("rejects insufficient payment", async function () {
      await expect(
        nft.connect(customer).buyTicket(0, 1, METADATA_URI, {
          value: ethers.parseUnits("0.5", "ether"),
        })
      ).to.be.revertedWith("Insufficient funds");
    });

    it("rejects a seat that does not exist", async function () {
      await expect(
        nft.connect(customer).buyTicket(0, 100, METADATA_URI, { value: TICKET_PRICE })
      ).to.be.revertedWith("Seat does not exist");
    });

    it("refunds overpayment after a successful purchase", async function () {
      const overpay = ethers.parseUnits("1.5", "ether");
      const buyerBalanceBefore = await ethers.provider.getBalance(customer.address);

      const transaction = await nft
        .connect(customer)
        .buyTicket(0, 3, METADATA_URI, { value: overpay });
      const receipt = await transaction.wait();
      const gasCost = receipt!.fee;

      const buyerBalanceAfter = await ethers.provider.getBalance(customer.address);
      expect(buyerBalanceBefore - buyerBalanceAfter).to.equal(TICKET_PRICE + gasCost);
      expect(await ethers.provider.getBalance(await nft.getAddress())).to.equal(TICKET_PRICE);
    });

    it("stores a standard ipfs URI and falls back to on-chain metadata", async function () {
      await nft.connect(customer).buyTicket(0, 4, "QmBareCid", { value: TICKET_PRICE });
      expect(await nft.tokenURI(1)).to.equal("ipfs://QmBareCid");

      await nft.connect(customer).buyTicket(0, 5, "", { value: TICKET_PRICE });
      const fallbackUri = await nft.tokenURI(2);
      expect(fallbackUri.startsWith("data:application/json;utf8,")).to.equal(true);
      expect(fallbackUri).to.include("Flow Concert");
      expect(fallbackUri).to.include('"Seat","value":"5"');
    });
  });

  describe("Withdraw", function () {
    let customerBalance: bigint;

    beforeEach(async () => {
      customerBalance = await ethers.provider.getBalance(customer.address);
      const transaction = await nft
        .connect(customer)
        .buyTicket(0, 81, METADATA_URI, { value: TICKET_PRICE });
      await transaction.wait();
    });

    it("Updated the contract balance", async function () {
      const contractBalance = await ethers.provider.getBalance(await nft.getAddress());
      expect(contractBalance).to.equal(TICKET_PRICE);
    });

    it("Updated the customer balance", async function () {
      const customerBalanceUpdated = await ethers.provider.getBalance(customer.address);
      expect(customerBalanceUpdated).to.be.lessThan(customerBalance);
    });

    it("Updated the owner balance", async function () {
      const ownerBalance = await ethers.provider.getBalance(deployer.address);
      const transaction = await nft.connect(deployer).withdrawFunds();
      await transaction.wait();
      const ownerBalanceUpdated = await ethers.provider.getBalance(deployer.address);
      expect(ownerBalanceUpdated).to.be.greaterThan(ownerBalance);
    });

    it("transfers the full contract balance to the owner", async function () {
      const contractAddress = await nft.getAddress();
      const ownerBalanceBefore = await ethers.provider.getBalance(deployer.address);
      const transaction = await nft.connect(deployer).withdrawFunds();
      const receipt = await transaction.wait();
      const gasCost = receipt!.fee;

      expect(await ethers.provider.getBalance(contractAddress)).to.equal(0);
      const ownerBalanceAfter = await ethers.provider.getBalance(deployer.address);
      expect(ownerBalanceAfter).to.equal(ownerBalanceBefore + TICKET_PRICE - gasCost);
    });

    it("rejects withdraw from a non-owner", async function () {
      await expect(nft.connect(customer).withdrawFunds()).to.be.revertedWithCustomError(
        nft,
        "OwnableUnauthorizedAccount"
      );
    });

    it("rejects withdraw when the contract has no funds", async function () {
      await nft.connect(deployer).withdrawFunds();
      await expect(nft.connect(deployer).withdrawFunds()).to.be.revertedWith(
        "No funds to withdraw"
      );
    });
  });
});
