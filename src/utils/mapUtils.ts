import { Landmark, Driver, VehicleType, VehicleOption } from '../types';
import { VEHICLE_OPTIONS, INDIAN_NAMES, VEHICLE_MODELS, LICENSE_STATE_CODES } from '../data/cities';

// Generate random OTP
export function generateOtp(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// Generate random transaction ID for UPI/Wallet payments
export function generateTxnId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'UPI';
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Generate license plate number (e.g., DL 3C AB 1234)
export function generateLicensePlate(cityId: string): string {
  const stateCode = LICENSE_STATE_CODES[cityId] || 'DL';
  const districtCode = String(Math.floor(1 + Math.random() * 14)).padStart(2, '0');
  const letters = String.fromCharCode(
    65 + Math.floor(Math.random() * 26),
    65 + Math.floor(Math.random() * 26)
  );
  const numbers = String(Math.floor(1000 + Math.random() * 9000));
  return `${stateCode} ${districtCode} ${letters} ${numbers}`;
}

// Calculate distance in km between two grid points (100 units = 3km)
export function calculateDistance(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const pixelDistance = Math.sqrt(dx * dx + dy * dy);
  // Scale so that full canvas diagonal (~1414px) is ~42km
  const distanceKm = parseFloat((pixelDistance * 0.03).toFixed(1));
  return Math.max(distanceKm, 1.2); // Minimum 1.2 km ride
}

// Calculate dynamic peak-hour surcharge multiplier (e.g. 1.0x to 1.5x)
export function getPeakHourMultiplier(): number {
  const hour = new Date().getHours();
  // Peak hours: 8-11 AM, 6-9 PM
  if ((hour >= 8 && hour <= 11) || (hour >= 18 && hour <= 21)) {
    return 1.35; // 1.35x Peak multiplier
  }
  return 1.0;
}

// Calculate fare in INR
export function calculateFare(distanceKm: number, option: VehicleOption, peakMultiplier: number): number {
  const rawFare = option.baseFare + distanceKm * option.ratePerKm;
  const finalFare = Math.round(rawFare * peakMultiplier);
  return finalFare;
}

// Generate realistic road path with block/Manhattan style grid turns
// to simulate city driving instead of flying straight across buildings!
export interface Point {
  x: number;
  y: number;
}

export function getRoutePath(startX: number, startY: number, endX: number, endY: number): Point[] {
  const path: Point[] = [];
  const steps = 120; // smoothness of car movement
  
  // Create an elegant 3-segment grid-like city path
  // (startX, startY) -> Intersect 1 -> Intersect 2 -> (endX, endY)
  // Let's create midpoints to simulate street grids
  const midX1 = startX + (endX - startX) * 0.4;
  const midY1 = startY;
  
  const midX2 = midX1;
  const midY2 = endY;

  // Segment 1: Horizontal start to midX1
  const seg1Count = Math.floor(steps * 0.35);
  for (let i = 0; i <= seg1Count; i++) {
    const t = i / seg1Count;
    path.push({
      x: startX + (midX1 - startX) * t,
      y: startY + (midY1 - startY) * t
    });
  }

  // Segment 2: Vertical midY1 to midY2
  const seg2Count = Math.floor(steps * 0.35);
  for (let i = 1; i <= seg2Count; i++) {
    const t = i / seg2Count;
    path.push({
      x: midX1 + (midX2 - midX1) * t,
      y: midY1 + (midY2 - midY1) * t
    });
  }

  // Segment 3: Horizontal midX2 to end
  const seg3Count = steps - seg1Count - seg2Count;
  for (let i = 1; i <= seg3Count; i++) {
    const t = i / seg3Count;
    path.push({
      x: midX2 + (endX - midX2) * t,
      y: midY2 + (endY - midY2) * t
    });
  }

  return path;
}

// Generate drivers clustered around a coordinates
export function generateDriversAround(x: number, y: number, cityId: string, count: number = 8): Driver[] {
  const drivers: Driver[] = [];
  const types: VehicleType[] = ['auto', 'moto', 'go', 'premier', 'xl'];

  for (let i = 0; i < count; i++) {
    const name = INDIAN_NAMES[Math.floor(Math.random() * INDIAN_NAMES.length)];
    const vehicleType = types[Math.floor(Math.random() * types.length)];
    const models = VEHICLE_MODELS[vehicleType];
    const vehicleName = models[Math.floor(Math.random() * models.length)];
    const licensePlate = generateLicensePlate(cityId);
    
    // Position driver randomly around the landmark within 80-180 pixel radius
    const angle = Math.random() * Math.PI * 2;
    const radius = 80 + Math.random() * 120;
    const driverX = Math.max(50, Math.min(950, x + Math.cos(angle) * radius));
    const driverY = Math.max(50, Math.min(950, y + Math.sin(angle) * radius));

    // Rating between 4.4 and 4.9
    const rating = parseFloat((4.3 + Math.random() * 0.6).toFixed(1));
    const avatarNum = Math.floor(1 + Math.random() * 70); // placeholder avatar number

    drivers.push({
      id: `driver-${cityId}-${vehicleType}-${i}`,
      name,
      avatar: `https://i.pravatar.cc/150?img=${avatarNum}`,
      rating,
      vehicleType,
      vehicleName,
      licensePlate,
      phone: `+91 ${9000000000 + Math.floor(Math.random() * 999999999)}`,
      x: driverX,
      y: driverY,
      isMoving: Math.random() > 0.4 // Some idle, some slow pacing
    });
  }

  return drivers;
}

// Get standard Indian driver cancellation/status mock remarks
export const DRIVER_MESSAGES = [
  "Bhaiya, where to go? (Location kya hai sir?)",
  "Aapka OTP bata dijiye tab tak.",
  "I am near the red light, arriving in 2 minutes.",
  "Sir, please make payment online or cash?",
  "I have arrived at the location, sir.",
  "Bhaiya, please don't cancel, I am reaching in 1 minute."
];

export const RIDER_MESSAGES = [
  "I am waiting near the main gate.",
  "Coming in 2 mins, please wait.",
  "Are you near the metro pillar?",
  "UPI payment is fine with you?",
  "Please turn on the AC."
];
