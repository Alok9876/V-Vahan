import { City, VehicleOption } from '../types';

export const CITIES: City[] = [
  {
    id: 'delhi',
    name: 'Delhi NCR',
    state: 'Delhi',
    description: 'The capital territory, covering Delhi, Gurgaon, Noida, and Ghaziabad.',
    landmarks: [
      { id: 'cp', name: 'Connaught Place', description: 'Central business hub, radial white colonnades', x: 500, y: 500 },
      { id: 'indiagate', name: 'India Gate', description: 'War memorial archway, central lawns', x: 520, y: 620 },
      { id: 'airport_del', name: 'Indira Gandhi Intl Airport (T3)', description: 'International gateway, west side', x: 180, y: 680 },
      { id: 'cybercity', name: 'Gurugram CyberCity', description: 'Ultra-modern corporate tech offices, southwest', x: 120, y: 880 },
      { id: 'noida62', name: 'Noida Sector 62', description: 'Major IT and industrial hub, far east', x: 880, y: 550 },
      { id: 'redfort', name: 'Red Fort', description: 'Historic Mughal fort complex, north Delhi', x: 550, y: 320 },
      { id: 'southext', name: 'South Extension', description: 'Premium shopping district, south Delhi', x: 450, y: 720 },
      { id: 'hauzkhas', name: 'Hauz Khas Village', description: 'Trendy cafes, pubs, and deer park, south-center', x: 380, y: 780 }
    ]
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    description: 'The financial capital, stretched along the Arabian Sea.',
    landmarks: [
      { id: 'gateway', name: 'Gateway of India', description: 'Colonial arch at Apollo Bunder, south end', x: 500, y: 920 },
      { id: 'marinedrive', name: 'Marine Drive', description: 'Queen\'s Necklace beach promenade', x: 380, y: 850 },
      { id: 'sealink', name: 'Bandra-Worli Sea Link', description: 'Stunning cable-stayed bridge over bay', x: 280, y: 550 },
      { id: 'airport_bom', name: 'Chhatrapati Shivaji Intl Airport (T2)', description: 'Centrally located terminal with peacock theme', x: 480, y: 400 },
      { id: 'juhu', name: 'Juhu Beach', description: 'Famous coastal beach, popular for street food', x: 250, y: 350 },
      { id: 'bkc', name: 'Bandra Kurla Complex (BKC)', description: 'Financial high-rises and exhibition centers', x: 520, y: 480 },
      { id: 'colaba', name: 'Colaba Causeway', description: 'Bustling market and restaurants, extreme south', x: 460, y: 980 },
      { id: 'borivali', name: 'Sanjay Gandhi National Park', description: 'Lush forest reserve, extreme north', x: 350, y: 120 }
    ]
  },
  {
    id: 'bangalore',
    name: 'Bengaluru',
    state: 'Karnataka',
    description: 'Silicon Valley of India, tree-lined avenues and tech hubs.',
    landmarks: [
      { id: 'cubbon', name: 'Cubbon Park', description: 'Green lung in center of Bengaluru', x: 500, y: 500 },
      { id: 'mgroad', name: 'MG Road Metro Station', description: 'Busy central commercial boulevard', x: 580, y: 480 },
      { id: 'indiranagar', name: 'Indiranagar 100 Feet Rd', description: 'Bustling café and brewery strip', x: 750, y: 420 },
      { id: 'whitefield', name: 'ITPB Whitefield', description: 'Mega IT park, technology hub on the east side', x: 920, y: 380 },
      { id: 'koramangala', name: 'Koramangala 1st Block', description: 'Startup central, cafes and co-working spaces', x: 650, y: 720 },
      { id: 'airport_blr', name: 'Kempegowda Intl Airport (T2)', description: 'Award-winning garden terminal, far north', x: 500, y: 100 },
      { id: 'hsr', name: 'HSR Layout Sector 1', description: 'Residential and start-up hot-spot, southeast', x: 720, y: 840 },
      { id: 'electronic_city', name: 'Electronic City Phase 1', description: 'Original tech park, southern outskirts', x: 800, y: 950 }
    ]
  },
  {
    id: 'hyderabad',
    name: 'Hyderabad',
    state: 'Telangana',
    description: 'City of Pearls and Biryani, blending heritage with Cyberabad.',
    landmarks: [
      { id: 'charminar', name: 'Charminar', description: 'Historic 16th-century mosque and bazaar, old city', x: 500, y: 820 },
      { id: 'hitech', name: 'HITEC City (Cyber Towers)', description: 'The tech epicenter, western Hyderabad', x: 180, y: 380 },
      { id: 'gachibowli', name: 'Gachibowli Financial Dist', description: 'Modern commercial skyscrapers and IT parks', x: 120, y: 480 },
      { id: 'jubileehills', name: 'Jubilee Hills Road No. 36', description: 'Upscale cafes, media houses, and residential area', x: 300, y: 420 },
      { id: 'hussainsagar', name: 'Hussain Sagar Lake (Buddha Statue)', description: 'Scenic lake in the center with giant stone Buddha', x: 550, y: 480 },
      { id: 'airport_hyd', name: 'Rajiv Gandhi Intl Airport', description: 'Modern airport terminal, far south', x: 500, y: 950 },
      { id: 'secunderabad', name: 'Secunderabad Junction', description: 'Major transit and railway hub, northeast', x: 750, y: 320 },
      { id: 'banjarahills', name: 'Banjara Hills Rd No. 1', description: 'Premium hotels and commercial complexes', x: 420, y: 450 }
    ]
  },
  {
    id: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    description: 'The Oxford of the East, cultural and automotive tech hub.',
    landmarks: [
      { id: 'shaniwar', name: 'Shaniwar Wada', description: '18th-century Peshwa fort ruins, old Pune', x: 450, y: 500 },
      { id: 'koregaon', name: 'Koregaon Park (KP Lane 1)', description: 'Premium leafy suburb, Osho ashram, food capital', x: 720, y: 450 },
      { id: 'hinjawadi', name: 'Hinjawadi Phase 1 IT Park', description: 'Massive technology complex, western Pune', x: 100, y: 350 },
      { id: 'fcroad', name: 'Fergusson College Road', description: 'Youth cultural hub, shopping and student cafes', x: 350, y: 520 },
      { id: 'vimannagar', name: 'Viman Nagar', description: 'Commercial center near the airport, northeast', x: 780, y: 320 },
      { id: 'airport_pnq', name: 'Pune Airport (Lohegaon)', description: 'Northeast air force base and terminal', x: 820, y: 220 },
      { id: 'kothrud', name: 'Kothrud (Chandni Chowk)', description: 'Lively residential suburb on the west side', x: 220, y: 680 },
      { id: 'hadapsar', name: 'Magarpatta City (Hadapsar)', description: 'Cyber city and eco-friendly township, east side', x: 880, y: 620 }
    ]
  }
];

export const VEHICLE_OPTIONS: VehicleOption[] = [
  {
    type: 'auto',
    name: 'Uber Auto',
    baseFare: 45,
    ratePerKm: 11,
    description: 'Quick & affordable auto-rickshaw rides. Perfect for traffic.',
    capacity: 3,
    etaMin: 2,
    image: '🛺'
  },
  {
    type: 'moto',
    name: 'Uber Moto',
    baseFare: 25,
    ratePerKm: 7,
    description: 'Fast, solo bike rides. Beat the city bottlenecks.',
    capacity: 1,
    etaMin: 1,
    image: '🏍️'
  },
  {
    type: 'go',
    name: 'Uber Go',
    baseFare: 75,
    ratePerKm: 14,
    description: 'Comfortable hatchbacks (Swift, WagonR) for daily commutes.',
    capacity: 4,
    etaMin: 3,
    image: '🚗'
  },
  {
    type: 'premier',
    name: 'Uber Premier',
    baseFare: 110,
    ratePerKm: 19,
    description: 'Premium sedans (Ciaz, Dzire) with top-rated partners.',
    capacity: 4,
    etaMin: 4,
    image: '🚘'
  },
  {
    type: 'xl',
    name: 'Uber XL',
    baseFare: 160,
    ratePerKm: 25,
    description: 'Spacious SUVs (Innova, Ertiga) for group travels & bags.',
    capacity: 6,
    etaMin: 5,
    image: '🚙'
  }
];

export const INDIAN_NAMES = [
  'Rahul Sharma', 'Amit Patel', 'Sandeep Singh', 'Aarav Mehta', 'Vikram Rao',
  'Priya Nair', 'Ananya Iyer', 'Rohan Gupta', 'Karan Verma', 'Manish Joshi',
  'Sunita Deshmukh', 'Aditya Prasad', 'Sanjay Kumar', 'Deepak Reddy', 'Harpreet Kaur'
];

export const VEHICLE_MODELS = {
  auto: ['Bajaj RE', 'Piaggio Ape', 'TVS King'],
  moto: ['Hero Splendor', 'Honda Shine', 'TVS Apache', 'Royal Enfield Classic'],
  go: ['Maruti WagonR', 'Hyundai Grand i10', 'Maruti Swift', 'Tata Tiago'],
  premier: ['Honda City', 'Maruti Suzuki Ciaz', 'Hyundai Verna', 'Toyota Etios'],
  xl: ['Toyota Innova Crysta', 'Maruti Suzuki Ertiga', 'Mahindra XUV500', 'Renault Triber']
};

export const LICENSE_STATE_CODES: Record<string, string> = {
  delhi: 'DL',
  mumbai: 'MH',
  bangalore: 'KA',
  hyderabad: 'TS',
  pune: 'MH'
};
