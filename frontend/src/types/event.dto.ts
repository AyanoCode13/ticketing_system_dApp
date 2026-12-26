export type GetEventDTO = {
  id: string;
  _name: string;
  _location: string;
  _date: string;
  _time: string;
  tickets: string;
  maxTickets: string;
  price: string;
};

export type CreateEventDTO = {
  name: string;
  location: string;
  date: string;
  time: string;
  tickets: string;
  priceEth: string;
};

export type OwnedTicketDTO = {
  tokenId: string;
  eventId: string;
  seat: string;
  uri: string;
  eventName: string;
  location: string;
  date: string;
  time: string;
  qrDataUrl: string;
};
