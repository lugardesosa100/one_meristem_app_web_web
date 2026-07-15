export interface CityOption {
  code: string;
  city: string;
  airport: string;
}

export const CITY_OPTIONS: CityOption[] = [
  { code: "LOS", city: "Lagos", airport: "Murtala Muhammed International Airport" },
  { code: "LHR", city: "London", airport: "Heathrow Airport" },
  { code: "CAI", city: "Cairo", airport: "Cairo International Airport" },
  { code: "DXB", city: "Dubai", airport: "Dubai International Airport" },
  { code: "JFK", city: "New York", airport: "John F. Kennedy International Airport" },
  { code: "ACC", city: "Accra", airport: "Kotoka International Airport" },
];

export const CABIN_CLASSES = ["Economy", "Premium Economy", "Business", "First Class"] as const;
export type CabinClass = (typeof CABIN_CLASSES)[number];

export interface FlightSegment {
  time: string;
  date: string;
  code: string;
  airport: string;
}

export interface FlightLeg {
  from: FlightSegment;
  to: FlightSegment;
  airline: string;
  flightNumber: string;
  aircraft: string;
  duration: string;
}

export interface FlightOffer {
  id: string;
  airline: string;
  airlineMark: string;
  airlineColor: string;
  price: number;
  cabinClass: string;
  classCode: string;
  stopsLabel: "Direct" | "1 stop";
  duration: string;
  outbound: FlightLeg;
  inbound: FlightLeg;
  layover: { duration: string; city: string; airport: string };
}

export const FLIGHT_OFFERS: FlightOffer[] = [
  {
    id: "flight-1",
    airline: "Qatar Airways",
    airlineMark: "QR",
    airlineColor: "#5C0632",
    price: 5906178,
    cabinClass: "Economy",
    classCode: "ClassQ",
    stopsLabel: "Direct",
    duration: "11h 50m",
    outbound: {
      from: { time: "09:50", date: "Mar 12, 2026", code: "LOS", airport: "Murtala Muhammed International Airport" },
      to: { time: "11:25", date: "Mar 12, 2026", code: "CAI", airport: "Cairo Intl" },
      airline: "British Airways BA492",
      flightNumber: "BA492",
      aircraft: "Airbus A320neo",
      duration: "2h 15m duration",
    },
    inbound: {
      from: { time: "09:50", date: "Mar 12, 2026", code: "CAI", airport: "Cairo Intl" },
      to: { time: "09:50", date: "Mar 12, 2026", code: "LHR", airport: "London Heathrow" },
      airline: "British Airways BA492",
      flightNumber: "BA492",
      aircraft: "Airbus A320neo",
      duration: "2h 15m duration",
    },
    layover: { duration: "13h 15m", city: "Layover in Cairo", airport: "Cairo Intl" },
  },
  {
    id: "flight-2",
    airline: "KLM Royal Dutch Airlines",
    airlineMark: "KL",
    airlineColor: "#00A1DE",
    price: 5906178,
    cabinClass: "Economy",
    classCode: "ClassQ",
    stopsLabel: "1 stop",
    duration: "11h 50m",
    outbound: {
      from: { time: "09:50", date: "Mar 12, 2026", code: "LOS", airport: "Murtala Muhammed International Airport" },
      to: { time: "11:25", date: "Mar 12, 2026", code: "CAI", airport: "Cairo Intl" },
      airline: "KLM Royal Dutch Airlines KL589",
      flightNumber: "KL589",
      aircraft: "Boeing 787-9",
      duration: "2h 15m duration",
    },
    inbound: {
      from: { time: "09:50", date: "Mar 12, 2026", code: "CAI", airport: "Cairo Intl" },
      to: { time: "09:50", date: "Mar 12, 2026", code: "LHR", airport: "London Heathrow" },
      airline: "KLM Royal Dutch Airlines KL589",
      flightNumber: "KL589",
      aircraft: "Boeing 787-9",
      duration: "2h 15m duration",
    },
    layover: { duration: "13h 15m", city: "Layover in Cairo", airport: "Cairo Intl" },
  },
  {
    id: "flight-3",
    airline: "KLM Royal Dutch Airlines",
    airlineMark: "KL",
    airlineColor: "#00A1DE",
    price: 5906178,
    cabinClass: "Economy",
    classCode: "ClassQ",
    stopsLabel: "1 stop",
    duration: "11h 50m",
    outbound: {
      from: { time: "09:50", date: "Mar 12, 2026", code: "LOS", airport: "Murtala Muhammed International Airport" },
      to: { time: "11:25", date: "Mar 12, 2026", code: "CAI", airport: "Cairo Intl" },
      airline: "KLM Royal Dutch Airlines KL589",
      flightNumber: "KL589",
      aircraft: "Boeing 787-9",
      duration: "2h 15m duration",
    },
    inbound: {
      from: { time: "09:50", date: "Mar 12, 2026", code: "CAI", airport: "Cairo Intl" },
      to: { time: "09:50", date: "Mar 12, 2026", code: "LHR", airport: "London Heathrow" },
      airline: "KLM Royal Dutch Airlines KL589",
      flightNumber: "KL589",
      aircraft: "Boeing 787-9",
      duration: "2h 15m duration",
    },
    layover: { duration: "13h 15m", city: "Layover in Cairo", airport: "Cairo Intl" },
  },
  {
    id: "flight-4",
    airline: "Qatar Airways",
    airlineMark: "QR",
    airlineColor: "#5C0632",
    price: 5906178,
    cabinClass: "Economy",
    classCode: "ClassQ",
    stopsLabel: "Direct",
    duration: "11h 50m",
    outbound: {
      from: { time: "09:50", date: "Mar 12, 2026", code: "LOS", airport: "Murtala Muhammed International Airport" },
      to: { time: "11:25", date: "Mar 12, 2026", code: "CAI", airport: "Cairo Intl" },
      airline: "British Airways BA492",
      flightNumber: "BA492",
      aircraft: "Airbus A320neo",
      duration: "2h 15m duration",
    },
    inbound: {
      from: { time: "09:50", date: "Mar 12, 2026", code: "CAI", airport: "Cairo Intl" },
      to: { time: "09:50", date: "Mar 12, 2026", code: "LHR", airport: "London Heathrow" },
      airline: "British Airways BA492",
      flightNumber: "BA492",
      aircraft: "Airbus A320neo",
      duration: "2h 15m duration",
    },
    layover: { duration: "13h 15m", city: "Layover in Cairo", airport: "Cairo Intl" },
  },
];

export interface HotelOffer {
  id: string;
  name: string;
  location: string;
  rating: number;
  pricePerNight: number;
  nights: number;
}

export const HOTEL_OFFERS: HotelOffer[] = Array.from({ length: 6 }).map((_, index) => ({
  id: `hotel-${index + 1}`,
  name: "Oakspring Hotel & Luxury Suites",
  location: "Lagos, Nigeria",
  rating: 4.9,
  pricePerNight: 42000,
  nights: 3,
}));

export interface RoomOption {
  id: string;
  name: string;
  bedType: string;
  size: string;
  freeCancellation: boolean;
  pricePerNight: number;
}

export const HOTEL_ROOMS: RoomOption[] = [
  { id: "room-1", name: "Deluxe Caldera View", bedType: "King Bed", size: "32m²", freeCancellation: true, pricePerNight: 42000 },
  { id: "room-2", name: "Deluxe Caldera View", bedType: "King Bed", size: "32m²", freeCancellation: true, pricePerNight: 42000 },
  { id: "room-3", name: "Deluxe Caldera View", bedType: "King Bed", size: "32m²", freeCancellation: true, pricePerNight: 42000 },
];

export const HOTEL_AMENITIES = ["Free WiFi", "Infinity Pool", "Premium Spa", "Breakfast"];

export const HOTEL_ABOUT =
  "Experience luxury redefined at Number Eleven Hotel, where elegance meets comfort in the heart of Ikeja. Immerse yourself in a haven of opulence, where every detail is meticulously crafted for your pleasure. From sumptuous accommodations to unparalleled amenities, indulge in a stay you won't forget.";

export interface TripRecord {
  id: string;
  type: "flight" | "hotel";
  title: string;
  status: "Confirmed";
  dateRange: string;
  bookingId: string;
  fromCode?: string;
  toCode?: string;
}

export const MOCK_TRIPS: TripRecord[] = [
  {
    id: "trip-1",
    type: "flight",
    title: "Lagos to London",
    status: "Confirmed",
    dateRange: "Oct 12 - Oct 18, 2026",
    bookingId: "TP8829",
    fromCode: "LOS",
    toCode: "LND",
  },
  {
    id: "trip-2",
    type: "hotel",
    title: "Paris Extravaganza",
    status: "Confirmed",
    dateRange: "Oct 12 - Oct 18, 2026",
    bookingId: "TP8829",
  },
  {
    id: "trip-3",
    type: "hotel",
    title: "Paris Extravaganza",
    status: "Confirmed",
    dateRange: "Oct 12 - Oct 18, 2026",
    bookingId: "TP8829",
  },
];
