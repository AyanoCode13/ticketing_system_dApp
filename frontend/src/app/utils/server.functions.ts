"use server";

import { GetEventDTO, OwnedTicketDTO } from "@/types/event.dto";
import QRCode from "qrcode";
import { ticketsOfOwner, viewEvent } from "./nfticket.server";

type PinataClient = {
  pinJSONToIPFS: (
    body: Record<string, unknown>,
    options?: Record<string, unknown>
  ) => Promise<{ IpfsHash: string }>;
};

function getPinataCredentials(): { apiKey: string; secret: string } | null {
  const apiKey = process.env.PINATA_API_KEY?.trim();
  const secret = process.env.PINATA_SECRET?.trim();
  if (!apiKey || !secret) {
    return null;
  }
  return { apiKey, secret };
}

function createPinataClient(): PinataClient | null {
  const credentials = getPinataCredentials();
  if (!credentials) {
    return null;
  }

  const pinataSDK = require("@pinata/sdk") as new (config: {
    pinataApiKey: string;
    pinataSecretApiKey: string;
  }) => PinataClient;

  return new pinataSDK({
    pinataApiKey: credentials.apiKey,
    pinataSecretApiKey: credentials.secret,
  });
}

export async function generateTicketQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 240,
    color: {
      dark: "#111111",
      light: "#ffffff",
    },
  });
}

function ticketQrPayload({
  tokenId,
  eventId,
  seat,
  owner,
  eventName,
}: {
  tokenId: string;
  eventId: string;
  seat: string;
  owner: string;
  eventName: string;
}): string {
  return JSON.stringify({
    tokenId,
    eventId,
    seat,
    owner,
    event: eventName,
  });
}

export async function prepareTicketMetadata({
  event,
  seat,
  owner,
}: {
  event: GetEventDTO;
  seat: number;
  owner: string;
}): Promise<string> {
  const pinata = createPinataClient();
  if (!pinata) {
    return "";
  }

  try {
    const metadata = {
      name: `${event._name} seat ${seat}`,
      description: `NFT ticket for ${event._name}`,
      attributes: [
        { trait_type: "Event", value: event._name },
        { trait_type: "Seat", value: String(seat) },
        { trait_type: "Date", value: event._date },
        { trait_type: "Time", value: event._time },
        { trait_type: "Location", value: event._location },
        { trait_type: "Owner", value: owner },
      ],
    };

    const { IpfsHash } = await pinata.pinJSONToIPFS(metadata, {
      pinataMetadata: {
        name: `${event._name}-seat-${seat}`,
      },
      pinataOptions: {
        cidVersion: 0,
      },
    });

    return IpfsHash ? `ipfs://${IpfsHash}` : "";
  } catch {
    return "";
  }
}

export async function getOwnedTickets(owner: string): Promise<OwnedTicketDTO[]> {
  if (!owner) {
    return [];
  }

  const owned = await ticketsOfOwner(owner);
  const events = new Map<string, GetEventDTO>();

  const tickets: OwnedTicketDTO[] = [];
  for (const ticket of owned) {
    let event = events.get(ticket.eventId);
    if (!event) {
      event = await viewEvent(ticket.eventId);
      events.set(ticket.eventId, event);
    }

    const qrDataUrl = await generateTicketQrDataUrl(
      ticketQrPayload({
        tokenId: ticket.tokenId,
        eventId: ticket.eventId,
        seat: ticket.seat,
        owner,
        eventName: event._name,
      })
    );

    tickets.push({
      tokenId: ticket.tokenId,
      eventId: ticket.eventId,
      seat: ticket.seat,
      uri: ticket.uri,
      eventName: event._name,
      location: event._location,
      date: event._date,
      time: event._time,
      qrDataUrl,
    });
  }

  return tickets;
}
