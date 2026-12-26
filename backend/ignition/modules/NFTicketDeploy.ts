import { ethers } from "hardhat";

const tokenConverter = (n: number) => {
  return ethers.parseUnits(n.toString(), "ether");
};

async function main() {
  const [deployer] = await ethers.getSigners();
  const NAME = "NFTicket";
  const SYMBOL = "NFTK";

  const nft = await ethers.getContractFactory(NAME);
  const nftContract = await nft.deploy(NAME, SYMBOL, deployer.address);
  await nftContract.waitForDeployment();
  console.log("NFTicket deployed to:", await nftContract.getAddress());

  const events = [
    {
      name: "Flow Concert",
      price: tokenConverter(1),
      date: "2025-12-12",
      time: "10:00PM CST",
      location: "Tokyo, JPN",
      maxTickets: 100,
    },
    {
      name: "Wrestlemania",
      price: tokenConverter(2),
      date: "2024-10-18",
      time: "10:00PM CST",
      location: "New York, USA",
      maxTickets: 200,
    },
    {
      name: "The Weekend Concert",
      price: tokenConverter(3),
      date: "2024-10-18",
      time: "10:00PM CST",
      location: "Los Angeles, USA",
      maxTickets: 200,
    },
  ];

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    const transaction = await nftContract.connect(deployer).createEvent(
      event.name,
      event.price,
      event.date,
      event.time,
      event.location,
      event.maxTickets
    );
    await transaction.wait();
  }

  const allEvents = await nftContract.viewAllEvents();
  console.log("Created demo events:", allEvents.length);
  console.log("Contract owner:", await nftContract.owner());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
