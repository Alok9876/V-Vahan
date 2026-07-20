export type VehicleType = 'auto' | 'moto' | 'go' | 'premier' | 'xl';

export interface VehicleOption {
  type: VehicleType;
  name: string;
  baseFare: number;
  ratePerKm: number;
  description: string;
  capacity: number;
  etaMin: number;
  image: string; // visual emoji or icon name
}

export interface Landmark {
  id: string;
  name: string;
  description: string;
  x: number; // 0 to 1000 for canvas grid coordinate
  y: number; // 0 to 1000 for canvas grid coordinate
}

export interface City {
  id: string;
  name: string;
  state: string;
  landmarks: Landmark[];
  description: string;
}

export interface Driver {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  vehicleType: VehicleType;
  vehicleName: string;
  licensePlate: string;
  phone: string;
  x: number; // Current location x
  y: number; // Current location y
  isMoving: boolean;
}

export type RideStatus =
  | 'idle'
  | 'searching'
  | 'matched'
  | 'en_route'
  | 'arrived'
  | 'started'
  | 'completed'
  | 'paying'
  | 'receipt';

export interface ChatMessage {
  id: string;
  sender: 'rider' | 'driver';
  text: string;
  timestamp: string;
}

export interface Ride {
  id: string;
  cityId: string;
  pickup: Landmark;
  dropoff: Landmark;
  vehicleType: VehicleType;
  fare: number;
  distance: number; // in km
  duration: number; // in minutes
  driver: Driver | null;
  status: RideStatus;
  otp: string;
  paymentMethod: 'upi' | 'wallet' | 'cash' | null;
  paymentDetails: {
    provider?: 'gpay' | 'phonepe' | 'paytm' | 'amazonpay' | 'custom_upi';
    upiId?: string;
    walletName?: string;
    txnId?: string;
    completedAt?: string;
  } | null;
  rating?: number;
  feedback?: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  savedPlaces: {
    home?: string;
    work?: string;
  };
}
