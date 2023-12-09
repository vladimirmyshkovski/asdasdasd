import { Passenger } from "./passenger";
import { Leg } from "./leg";
export declare class Airline {
    ticket_number?: string;
    booking_reference?: string;
    passengers?: Passenger[];
    legs?: Leg[];
}
