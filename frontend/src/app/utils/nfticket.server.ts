import abi from "@/artifacts/NFTicket.json";
import { GetEventDTO } from "@/types/event.dto";
import { getContract, getWeb3 } from "./web3";

type RawEvent = {
  id: bigint | number | string;
  _name: string;
  _location: string;
  _date: string;
  _time: string;
  tickets: bigint | number | string;
  maxTickets: bigint | number | string;
  price: bigint | number | string;
};

function requireEnv(name: "NEXT_PUBLIC_CONTRACT_SERVER" | "NEXT_PUBLIC_CONTRACT_ADDRESS"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

export function getServerContract() {
  const web3 = getWeb3({ provider: requireEnv("NEXT_PUBLIC_CONTRACT_SERVER") });
  return getContract({
    web3,
    abi: abi.abi,
    address: requireEnv("NEXT_PUBLIC_CONTRACT_ADDRESS"),
  });
}

function toEventDto(event: RawEvent): GetEventDTO {
  return {
    id: event.id.toString(),
    _name: event._name,
    _location: event._location,
    _date: event._date,
    _time: event._time,
    tickets: event.tickets.toString(),
    maxTickets: event.maxTickets.toString(),
    price: event.price.toString(),
  };
}

export async function viewAllEvents(): Promise<GetEventDTO[]> {
  const contract = getServerContract();
  const events = (await contract.methods.viewAllEvents().call()) as RawEvent[];
  return events.map(toEventDto);
}

export async function viewEvent(eventId: string): Promise<GetEventDTO> {
  const contract = getServerContract();
  const event = (await contract.methods.viewEvent(eventId).call()) as RawEvent;
  return toEventDto(event);
}

export async function getSeatsTaken(eventId: string): Promise<number[]> {
  const contract = getServerContract();
  const seats = (await contract.methods.getSeatsTaken(eventId).call()) as Array<
    bigint | number | string
  >;
  return seats.map((seat) => Number(seat.toString()));
}

type RawOwnedTicket = {
  tokenId: bigint | number | string;
  eventId: bigint | number | string;
  seat: bigint | number | string;
  uri: string;
};

export type ChainOwnedTicket = {
  tokenId: string;
  eventId: string;
  seat: string;
  uri: string;
};

export async function ticketsOfOwner(owner: string): Promise<ChainOwnedTicket[]> {
  const contract = getServerContract();
  const tickets = (await contract.methods.ticketsOfOwner(owner).call()) as RawOwnedTicket[];
  return tickets.map((ticket) => ({
    tokenId: ticket.tokenId.toString(),
    eventId: ticket.eventId.toString(),
    seat: ticket.seat.toString(),
    uri: ticket.uri,
  }));
}

export async function getTicket(
  tokenId: string
): Promise<{ eventId: string; seat: string }> {
  const contract = getServerContract();
  const ticket = (await contract.methods.getTicket(tokenId).call()) as {
    eventId: bigint | number | string;
    seat: bigint | number | string;
    0?: bigint | number | string;
    1?: bigint | number | string;
  };

  return {
    eventId: (ticket.eventId ?? ticket[0] ?? "").toString(),
    seat: (ticket.seat ?? ticket[1] ?? "").toString(),
  };
}
