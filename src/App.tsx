import { useState, useEffect, useRef } from 'react';
import { City, Landmark, VehicleOption, Driver, Ride, ChatMessage, UserProfile } from './types';
import { CITIES, VEHICLE_OPTIONS } from './data/cities';
import MapCanvas from './components/MapCanvas';
import RideSelector from './components/RideSelector';
import PaymentProcessor from './components/PaymentProcessor';
import ChatAndCall from './components/ChatAndCall';
import RideHistory from './components/RideHistory';
import LoginScreen from './components/LoginScreen';
import { generateDriversAround, getRoutePath, calculateDistance, calculateFare, getPeakHourMultiplier, Point, generateOtp } from './utils/mapUtils';
import { MapPin, Navigation, Star, Heart, User, Clock, Wallet, CheckCircle2, ShieldCheck, Key, RefreshCw, LogOut, Info, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // --- Authentication Gateway State ---
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  // --- Profile & Wallet State ---
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Harsh Vardhan',
    email: 'harshvardhan@gmail.com',
    phone: '+91 98765 43210',
    savedPlaces: {
      home: 'Connaught Place, New Delhi',
      work: 'Gurugram CyberCity'
    }
  });
  const [walletBalance, setWalletBalance] = useState<number>(1200); // INR Rupees
  const [showProfileModal, setShowProfileModal] = useState(false);

  // --- Location / City State ---
  const [currentCity, setCurrentCity] = useState<City>(CITIES[0]); // Default Delhi
  const [pickup, setPickup] = useState<Landmark | null>(null);
  const [dropoff, setDropoff] = useState<Landmark | null>(null);

  // --- Vehicle & Active Booking State ---
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleOption>(VEHICLE_OPTIONS[0]);
  const [nearbyDrivers, setNearbyDrivers] = useState<Driver[]>([]);
  const [activeRide, setActiveRide] = useState<Ride | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [rideHistory, setRideHistory] = useState<Ride[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // --- Real-time Tracking & Simulation Coordinates ---
  const [activeRoute, setActiveRoute] = useState<Point[]>([]);
  const [driverPosition, setDriverPosition] = useState<Point | null>(null);
  const [driverRouteIndex, setDriverRouteIndex] = useState<number>(0);
  const trackingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // --- Loading / Search matching ticker ---
  const [matchingStatusText, setMatchingStatusText] = useState('Finding closest partner...');

  // Initialize: Load history from localStorage and populate nearby drivers around city center
  useEffect(() => {
    const saved = localStorage.getItem('uber_india_history');
    if (saved) {
      try {
        setRideHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Error reading ride history:", e);
      }
    }

    const savedBalance = localStorage.getItem('uber_india_wallet');
    if (savedBalance) {
      const b = parseFloat(savedBalance);
      if (!isNaN(b)) setWalletBalance(b);
    }

    // Populate initial drivers around the central landmark of the city
    if (currentCity.landmarks.length > 0) {
      const centerNode = currentCity.landmarks[0];
      setNearbyDrivers(generateDriversAround(centerNode.x, centerNode.y, currentCity.id, 8));
    }
  }, [currentCity]);

  // Save wallet balance to localStorage on change
  const handleUpdateWalletBalance = (newBalance: number) => {
    setWalletBalance(newBalance);
    localStorage.setItem('uber_india_wallet', newBalance.toString());
  };

  // Re-generate drivers when user changes city
  const handleCityChange = (city: City) => {
    setCurrentCity(city);
    setPickup(null);
    setDropoff(null);
    setActiveRide(null);
    setDriverPosition(null);
    setActiveRoute([]);
  };

  // Handle map/list landmark selection
  const handleSelectLocation = (type: 'pickup' | 'dropoff', landmark: Landmark | null) => {
    if (type === 'pickup') {
      setPickup(landmark);
      // Generate active mock drivers clustering specifically around the chosen pickup landmark!
      if (landmark) {
        setNearbyDrivers(generateDriversAround(landmark.x, landmark.y, currentCity.id, 8));
      }
    } else {
      setDropoff(landmark);
    }
  };

  // --- Core State Machine Booking Action ---
  const handleConfirmRide = () => {
    if (!pickup || !dropoff) return;

    const distance = calculateDistance(pickup.x, pickup.y, dropoff.x, dropoff.y);
    const peak = getPeakHourMultiplier();
    const fare = calculateFare(distance, selectedVehicle, peak);
    const duration = Math.round(distance * 2.2 + 4);

    // Transition to 'searching' state
    const initialRide: Ride = {
      id: `UBR-${Math.floor(100000 + Math.random() * 900000)}`,
      cityId: currentCity.id,
      pickup,
      dropoff,
      vehicleType: selectedVehicle.type,
      fare,
      distance,
      duration,
      driver: null,
      status: 'searching',
      otp: generateOtp(),
      paymentMethod: null,
      paymentDetails: null,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    };

    setActiveRide(initialRide);
    setChatMessages([]);

    // Step 1: Simulate searching/radar sonar scan
    let searchTick = 0;
    const statusMessages = [
      'Pinging closest drivers...',
      'Matching route directions...',
      'Driver accepting booking request...',
      'Sanjay Kumar accepted your request!'
    ];

    const searchInterval = setInterval(() => {
      setMatchingStatusText(statusMessages[searchTick]);
      searchTick += 1;

      if (searchTick >= statusMessages.length) {
        clearInterval(searchInterval);
        
        // Match a driver of the appropriate vehicle category from the nearby pool
        const matchingDriver = nearbyDrivers.find(d => d.vehicleType === selectedVehicle.type) || nearbyDrivers[0];
        
        // Transition state to 'matched' and set active en_route tracking path!
        const updatedRide: Ride = {
          ...initialRide,
          driver: matchingDriver,
          status: 'matched'
        };
        setActiveRide(updatedRide);

        // Generate the route path from the matched driver's starting coordinate to the Pickup location
        const driverRoute = getRoutePath(matchingDriver.x, matchingDriver.y, pickup.x, pickup.y);
        setActiveRoute(driverRoute);
        setDriverPosition({ x: matchingDriver.x, y: matchingDriver.y });
        setDriverRouteIndex(0);

        // Transition to 'en_route' (driver is coming to pick up user) after a brief matched splash
        setTimeout(() => {
          setActiveRide(prev => prev ? { ...prev, status: 'en_route' } : null);
        }, 1800);
      }
    }, 1200);
  };

  // --- Real-time Driver coordinate simulation loop ---
  useEffect(() => {
    if (!activeRide) return;

    const status = activeRide.status;

    // We only simulate vehicle motion during 'en_route' or 'started' states
    if (status === 'en_route' || status === 'started') {
      const speedMs = status === 'en_route' ? 140 : 200; // slightly faster trip progress than arrival

      trackingIntervalRef.current = setInterval(() => {
        setDriverRouteIndex((prevIndex) => {
          const nextIndex = prevIndex + 1;

          if (nextIndex < activeRoute.length) {
            setDriverPosition(activeRoute[nextIndex]);
            return nextIndex;
          } else {
            // Reached the destination of the active route segment!
            clearInterval(trackingIntervalRef.current!);

            if (status === 'en_route') {
              // Driver has arrived at the Pickup spot
              setActiveRide(prev => prev ? { ...prev, status: 'arrived' } : null);
              setDriverPosition(pickup);
            } else {
              // Driver reached Dropoff destination
              setActiveRide(prev => prev ? { ...prev, status: 'completed' } : null);
              setDriverPosition(dropoff);
              
              // Direct transit to secure payment checkouts
              setTimeout(() => {
                setActiveRide(prev => prev ? { ...prev, status: 'paying' } : null);
              }, 1200);
            }
            return prevIndex;
          }
        });
      }, speedMs);
    }

    return () => {
      if (trackingIntervalRef.current) clearInterval(trackingIntervalRef.current);
    };
  }, [activeRide?.status, activeRoute]);

  // Start active ride trip once user enters OTP
  const handleVerifyOtp = () => {
    if (!activeRide || !pickup || !dropoff) return;

    // Set route from Pickup to Dropoff coordinates for active trip progress simulation
    const tripRoute = getRoutePath(pickup.x, pickup.y, dropoff.x, dropoff.y);
    setActiveRoute(tripRoute);
    setDriverPosition(pickup);
    setDriverRouteIndex(0);

    setActiveRide(prev => prev ? { ...prev, status: 'started' } : null);
    
    // Auto-inject a friendly driver starting greeting in chat
    setTimeout(() => {
      handleReceiveDriverMessage("Ride started, sir. AC is working, relax. Let me know if you want to follow GPS map route.");
    }, 1500);
  };

  // --- Chat and Call Simulation Callbacks ---
  const handleSendMessage = (text: string) => {
    const newMessage: ChatMessage = {
      id: `msg-rider-${Date.now()}`,
      sender: 'rider',
      text,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, newMessage]);
  };

  const handleReceiveDriverMessage = (text: string) => {
    const newMessage: ChatMessage = {
      id: `msg-driver-${Date.now()}`,
      sender: 'driver',
      text,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, newMessage]);
  };

  // --- Payment Checkout Success ---
  const handlePaymentComplete = (method: 'upi' | 'wallet' | 'cash', details: any) => {
    if (!activeRide) return;

    const completedRide: Ride = {
      ...activeRide,
      status: 'receipt',
      paymentMethod: method,
      paymentDetails: details
    };

    setActiveRide(completedRide);
  };

  // --- Receipt Feedback Rating ---
  const handleFeedbackSubmit = (rating: number, feedback: string) => {
    if (!activeRide) return;

    const finalRideRecord: Ride = {
      ...activeRide,
      rating,
      feedback
    };

    // Save finalized booking record to trip history directory
    const updatedHistory = [finalRideRecord, ...rideHistory];
    setRideHistory(updatedHistory);
    localStorage.setItem('uber_india_history', JSON.stringify(updatedHistory));

    // Reset workflow state back to idle booking selection
    setActiveRide(null);
    setPickup(null);
    setDropoff(null);
    setActiveRoute([]);
    setDriverPosition(null);
  };

  const handleClearHistory = () => {
    setRideHistory([]);
    localStorage.removeItem('uber_india_history');
  };

  if (!isLoggedIn) {
    return (
      <LoginScreen
        onLoginSuccess={(profile) => {
          setUserProfile(profile);
          setIsLoggedIn(true);
        }}
      />
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans text-slate-800 antialiased" id="vahan-clone-app">
      
      {/* 1. SIDEBAR: Booking Controls vs. Invoice History */}
      <div className="w-[400px] h-full shrink-0 flex flex-col relative z-30 border-r border-slate-200 bg-white shadow-xl">
        
        {/* Navigation/Branding rail */}
        <div className="px-5 py-4 bg-white flex items-center justify-between border-b border-slate-200 shadow-sm shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black text-blue-600 font-display tracking-tighter">
              VAHAN
            </span>
            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/50 px-1.5 py-0.5 rounded uppercase tracking-wide">
              India
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Wallet Quick Balance Trigger */}
            <button
              onClick={() => setShowProfileModal(true)}
              className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 font-semibold font-mono transition shadow-sm"
            >
              <Wallet className="w-3.5 h-3.5 text-blue-600" />
              ₹{walletBalance}
            </button>

            {/* Past Rides History Button */}
            <button
              onClick={() => {
                setShowHistory(!showHistory);
                setShowProfileModal(false);
              }}
              className={`p-1.5 rounded-lg border transition ${
                showHistory 
                  ? 'bg-blue-50 border-blue-200 text-blue-600 font-semibold' 
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
              title="Your Trips"
            >
              <Clock className="w-4 h-4" />
            </button>

            {/* Profile Avatar Trigger */}
            <button
              onClick={() => {
                setShowProfileModal(!showProfileModal);
                setShowHistory(false);
              }}
              className="w-8 h-8 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-full flex items-center justify-center text-slate-700 font-bold text-xs transition shadow-sm"
              title="Account"
            >
              {userProfile.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </button>
          </div>
        </div>

        {/* Modular Left Rail Viewport */}
        <div className="flex-1 overflow-hidden bg-white">
          {showHistory ? (
            <RideHistory
              rides={rideHistory}
              onClearHistory={handleClearHistory}
              onClose={() => setShowHistory(false)}
            />
          ) : activeRide && (activeRide.status === 'paying' || activeRide.status === 'receipt') ? (
            /* SECURE IN-APP PAYMENT SLIDER */
            <PaymentProcessor
              ride={activeRide}
              walletBalance={walletBalance}
              onUpdateWalletBalance={handleUpdateWalletBalance}
              onPaymentComplete={handlePaymentComplete}
            />
          ) : (
            /* STANDARD BOOKING AND OPTIONS SELECTOR */
            <RideSelector
              cities={CITIES}
              currentCity={currentCity}
              onCityChange={handleCityChange}
              pickup={pickup}
              dropoff={dropoff}
              onSelectLocation={handleSelectLocation}
              selectedVehicle={selectedVehicle}
              onVehicleSelect={setSelectedVehicle}
              onConfirmRide={handleConfirmRide}
            />
          )}
        </div>
      </div>

      {/* 2. MAIN CENTER ENGINE: Visual Traffic Map Simulator */}
      <div className="flex-1 h-full relative z-10 flex flex-col">
        <MapCanvas
          city={currentCity}
          pickup={pickup}
          dropoff={dropoff}
          activeRide={activeRide}
          nearbyDrivers={nearbyDrivers}
          onSelectLocation={handleSelectLocation}
          driverPosition={driverPosition}
          activeRoute={activeRoute}
        />

        {/* BOTTOM ACTIVE BOOKING OVERLAY SHEETS */}
        <AnimatePresence>
          {activeRide && (
            <motion.div
              initial={{ y: 250, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 250, opacity: 0 }}
              className="absolute bottom-6 left-6 right-6 z-40 max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-800"
              id="active-booking-overlay-panel"
            >
              {/* STATUS HEADER */}
              <div className="px-5 py-4 bg-slate-50 flex items-center justify-between border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                  </span>
                  <div className="text-sm font-bold capitalize text-slate-900 font-display">
                    {activeRide.status === 'searching' && 'Requesting Ride...'}
                    {activeRide.status === 'matched' && 'Match Confirmed!'}
                    {activeRide.status === 'en_route' && 'Driver is en-route'}
                    {activeRide.status === 'arrived' && 'Driver has arrived at location'}
                    {activeRide.status === 'started' && 'Trip In-Progress'}
                    {activeRide.status === 'completed' && 'Destination Reached!'}
                    {activeRide.status === 'paying' && 'Awaiting Payment Settlement'}
                    {activeRide.status === 'receipt' && 'Trip Invoice Receipt'}
                  </div>
                </div>
                <div className="text-xs text-slate-500 font-bold font-mono">
                  {activeRide.id}
                </div>
              </div>

              {/* DYNAMIC VIEW FOR THE CURRENT STATE */}
              {activeRide.status === 'searching' ? (
                /* SONAR SEARCH SCREEN */
                <div className="p-8 text-center flex flex-col items-center gap-5">
                  <div className="relative flex items-center justify-center w-20 h-20 bg-blue-50 border border-blue-100 rounded-full">
                    <div className="absolute inset-0 rounded-full border border-blue-500/20 scale-150 animate-pulse-ring" />
                    <div className="absolute inset-0 rounded-full border border-blue-500/10 scale-200 animate-pulse-ring" />
                    <Navigation className="w-8 h-8 text-blue-600 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base font-display">{matchingStatusText}</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-[320px] mx-auto leading-relaxed">
                      Connecting with drivers within 1.5 km of {pickup?.name}. Peak hours can cause minor delays.
                    </p>
                  </div>
                </div>
              ) : activeRide.status === 'matched' ? (
                /* MATCH CONFIRMED SPLASH */
                <div className="p-8 text-center flex flex-col items-center gap-4">
                  <span className="text-5xl animate-bounce">🎉</span>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg font-display">Booking Confirmed!</h3>
                    <p className="text-xs text-slate-500 mt-1">Matched with <span className="font-semibold text-slate-800">{activeRide.driver?.name}</span> on {activeRide.driver?.vehicleName}</p>
                  </div>
                </div>
              ) : (activeRide.status === 'en_route' || activeRide.status === 'arrived' || activeRide.status === 'started') ? (
                /* ACTIVE TRACKING SHEET + COMMUNICATIONS CHAT */
                <div className="flex flex-col bg-white">
                  {/* Driver Card Body */}
                  <div className="p-4 bg-slate-50/50 flex items-center justify-between gap-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-100 rounded-full overflow-hidden border border-slate-200 shrink-0 shadow-sm">
                        <img src={activeRide.driver?.avatar} alt="Driver" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5 font-display">
                          {activeRide.driver?.name}
                          <span className="text-xs bg-yellow-500/10 text-yellow-700 px-1.5 py-0.2 rounded font-bold flex items-center gap-0.5 border border-yellow-500/20">
                            ⭐ {activeRide.driver?.rating}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 font-semibold">
                          {activeRide.driver?.vehicleName} • <span className="text-slate-800 font-mono font-bold">{activeRide.driver?.licensePlate}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1.5">
                          Distance: <strong className="text-slate-800 font-mono font-bold">{activeRide.distance} km</strong> • ETA: <strong className="text-slate-800 font-mono font-bold">{activeRide.duration} mins</strong>
                        </div>
                      </div>
                    </div>

                    {/* Interactive OTP Pin or Actions */}
                    <div className="text-right">
                      {activeRide.status === 'arrived' ? (
                        <div className="flex flex-col items-center gap-2">
                          <button
                            onClick={handleVerifyOtp}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg transition shadow-md shadow-blue-100"
                          >
                            Verify OTP & Start Trip
                          </button>
                          <div className="text-[9px] text-slate-400 font-medium">Share your secure ride PIN with driver</div>
                        </div>
                      ) : (
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl inline-block text-center shadow-inner">
                          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Ride OTP PIN</div>
                          <div className="text-lg font-black text-blue-600 font-mono tracking-widest mt-0.5">{activeRide.otp}</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ELEGANT DRIVER INTERACTIVE MESSENGER & AUDIO CALL CHASSIS */}
                  <ChatAndCall
                    ride={activeRide}
                    chatMessages={chatMessages}
                    onSendMessage={handleSendMessage}
                    onReceiveDriverMessage={handleReceiveDriverMessage}
                  />
                </div>
              ) : activeRide.status === 'completed' ? (
                /* TRIP FINISHED LOADER SPLASH */
                <div className="p-8 text-center flex flex-col items-center gap-4">
                  <div className="w-12 h-12 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-base font-display">You have Arrived!</h3>
                    <p className="text-xs text-slate-500 mt-1">Calculating final fare billing details for {pickup?.name} to {dropoff?.name}...</p>
                  </div>
                </div>
              ) : activeRide.status === 'receipt' ? (
                /* TRIP COMPLETED & RATING FEEDBACK REVIEW PANEL */
                <FeedbackPanel
                  ride={activeRide}
                  onSubmitFeedback={handleFeedbackSubmit}
                />
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. PROFILE MODAL / WALLET MANAGE OVERLAY */}
      <AnimatePresence>
        {showProfileModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md shadow-2xl relative text-slate-800"
            >
              <button
                onClick={() => setShowProfileModal(false)}
                className="absolute top-4 right-4 p-1 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-800 border border-slate-200/60 transition"
              >
                <X className="w-4 h-4" />
              </button>

              <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-slate-900 font-display">
                <User className="w-5 h-5 text-blue-600" />
                Rider Account Profile
              </h2>

              {/* Profile Card Summary */}
              <div className="flex items-center gap-3.5 p-4 bg-slate-50 rounded-xl border border-slate-200/80 mb-5">
                <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-lg font-display">
                  {userProfile.name[0]}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{userProfile.name}</h3>
                  <p className="text-xs text-slate-500">{userProfile.email}</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{userProfile.phone}</p>
                </div>
              </div>

              {/* Wallet Section */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-blue-600" />
                    <span className="text-xs text-slate-600 font-medium">Digital Wallet Cash Balance</span>
                  </div>
                  <span className="text-base font-black text-blue-600 font-mono">₹{walletBalance}</span>
                </div>

                <div className="border-t border-slate-200/80 pt-3">
                  <label className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1.5 block">Add Balance (Simulated Recharge)</label>
                  <div className="flex gap-2">
                    {['₹300', '₹500', '₹1000'].map(val => {
                      const num = parseFloat(val.replace('₹', ''));
                      return (
                        <button
                          key={val}
                          onClick={() => handleUpdateWalletBalance(walletBalance + num)}
                          className="flex-1 bg-white hover:bg-slate-50 text-xs text-slate-800 font-bold py-2 rounded-lg border border-slate-200 shadow-sm transition"
                        >
                          +{val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsLoggedIn(false);
                  setShowProfileModal(false);
                }}
                className="w-full mt-4 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs py-2.5 rounded-xl border border-red-100 transition shadow-sm"
              >
                <LogOut className="w-4 h-4" />
                Sign Out of Vahan India
              </button>

              <div className="text-[10px] text-slate-400 text-center mt-5">
                © {new Date().getFullYear()} VAHAN Technologies Inc. All payments processed securely.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- SUB PANEL COMPONENT: STAR FEEDBACK AFTER TRIP FINISH ---
interface FeedbackPanelProps {
  ride: Ride;
  onSubmitFeedback: (rating: number, feedback: string) => void;
}

function FeedbackPanel({ ride, onSubmitFeedback }: FeedbackPanelProps) {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  const submitLogs = () => {
    onSubmitFeedback(rating, feedbackText);
  };

  return (
    <div className="p-6 text-center bg-white flex flex-col gap-4 max-w-sm mx-auto" id="feedback-panel">
      <div className="w-12 h-12 bg-blue-50 rounded-full border border-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-1 animate-bounce">
        <CheckCircle2 className="w-6 h-6" />
      </div>

      <div>
        <h3 className="font-bold text-slate-900 text-base font-display">Rate Your Journey!</h3>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">Payment of <strong className="text-slate-800">₹{ride.fare}</strong> was settled successfully via {ride.paymentMethod?.toUpperCase()}.</p>
      </div>

      {/* Star Icons review */}
      <div className="flex justify-center gap-2 my-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(null)}
            className="p-1 text-yellow-500 hover:scale-125 transition"
          >
            <Star
              className={`w-7 h-7 ${
                (hoverRating !== null ? hoverRating >= star : rating >= star)
                  ? 'fill-yellow-500 text-yellow-500'
                  : 'text-slate-200'
              }`}
            />
          </button>
        ))}
      </div>

      <textarea
        value={feedbackText}
        onChange={(e) => setFeedbackText(e.target.value)}
        placeholder="How was your trip? Leave a compliment for Sanjay..."
        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
        rows={3}
      />

      <button
        onClick={submitLogs}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs shadow-lg shadow-blue-100 transition"
      >
        Submit Review & End Trip
      </button>
    </div>
  );
}
