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
