import { create } from "zustand";
import type { CabinClass } from "@/data/travel-mock-data";
import type { FlightOffer, HotelOffer, RoomOption } from "@/data/travel-mock-data";

export interface TravelerCount {
  adults: number;
  children: number;
  infants: number;
}

export interface FlightSearchCriteria {
  tripType: "Round-trip" | "One-way" | "Multiple Destinations";
  fromCity: string;
  toCity: string;
  departureDate: string;
  returnDate: string;
  travelers: TravelerCount;
  cabinClass: CabinClass;
}

export interface HotelSearchCriteria {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
}

export interface TravellerDetail {
  title: string;
  firstName: string;
  lastName: string;
  middleName: string;
  dob: string;
  nationality: string;
  gender: string;
  mobile: string;
}

interface TravelState {
  flightSearch: FlightSearchCriteria | null;
  selectedFlight: FlightOffer | null;
  travellers: TravellerDetail[];

  hotelSearch: HotelSearchCriteria | null;
  selectedHotel: HotelOffer | null;
  selectedRoom: RoomOption | null;
  guests: TravellerDetail[];

  lastBookingId: string | null;

  setFlightSearch: (criteria: FlightSearchCriteria) => void;
  setSelectedFlight: (flight: FlightOffer) => void;
  setTravellers: (travellers: TravellerDetail[]) => void;

  setHotelSearch: (criteria: HotelSearchCriteria) => void;
  setSelectedHotel: (hotel: HotelOffer) => void;
  setSelectedRoom: (room: RoomOption) => void;
  setGuests: (guests: TravellerDetail[]) => void;

  setLastBookingId: (id: string) => void;
}

export const useTravelStore = create<TravelState>()((set) => ({
  flightSearch: null,
  selectedFlight: null,
  travellers: [],

  hotelSearch: null,
  selectedHotel: null,
  selectedRoom: null,
  guests: [],

  lastBookingId: null,

  setFlightSearch: (criteria) => set({ flightSearch: criteria }),
  setSelectedFlight: (flight) => set({ selectedFlight: flight }),
  setTravellers: (travellers) => set({ travellers }),

  setHotelSearch: (criteria) => set({ hotelSearch: criteria }),
  setSelectedHotel: (hotel) => set({ selectedHotel: hotel }),
  setSelectedRoom: (room) => set({ selectedRoom: room }),
  setGuests: (guests) => set({ guests }),

  setLastBookingId: (id) => set({ lastBookingId: id }),
}));
