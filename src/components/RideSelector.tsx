import { City, Landmark, VehicleOption } from '../types';
import { VEHICLE_OPTIONS } from '../data/cities';
import { calculateDistance, calculateFare, getPeakHourMultiplier } from '../utils/mapUtils';
import { MapPin, ArrowUpDown, ChevronRight, Navigation, Info, Zap } from 'lucide-react';
import { useState } from 'react';

interface RideSelectorProps {
  cities: City[];
  currentCity: City;
  onCityChange: (city: City) => void;
  pickup: Landmark | null;
  dropoff: Landmark | null;
  onSelectLocation: (type: 'pickup' | 'dropoff', landmark: Landmark | null) => void;
  selectedVehicle: VehicleOption;
  onVehicleSelect: (option: VehicleOption) => void;
  onConfirmRide: () => void;
}

export default function RideSelector({
  cities,
  currentCity,
  onCityChange,
  pickup,
  dropoff,
  onSelectLocation,
  selectedVehicle,
  onVehicleSelect,
  onConfirmRide
}: RideSelectorProps) {
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  // Calculate distance & surcharge multiplier
  const distance = pickup && dropoff ? calculateDistance(pickup.x, pickup.y, dropoff.x, dropoff.y) : 0;
  const peakMultiplier = getPeakHourMultiplier();
  const isPeak = peakMultiplier > 1;

  // Swap pickup & dropoff
  const handleSwap = () => {
    const temp = pickup;
    onSelectLocation('pickup', dropoff);
    onSelectLocation('dropoff', temp);
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-800" id="ride-selector-panel">
      {/* City Switcher Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Select Service City</div>
        <div className="relative">
          <button
            onClick={() => setShowCityDropdown(!showCityDropdown)}
            className="w-full flex items-center justify-between px-3 py-2.5 bg-white hover:bg-slate-50 rounded-lg text-sm font-medium text-slate-800 border border-slate-200 shadow-sm transition"
          >
            <span className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-blue-600" />
              {currentCity.name}, {currentCity.state}
            </span>
            <span className="text-xs text-slate-500">Change</span>
          </button>

          {showCityDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-lg shadow-xl z-20 max-h-56 overflow-y-auto">
              {cities.map((city) => (
                <button
                  key={city.id}
                  onClick={() => {
                    onCityChange(city);
                    setShowCityDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 transition flex flex-col ${
                    currentCity.id === city.id ? 'bg-slate-50 font-medium border-l-2 border-blue-600' : ''
                  }`}
                >
                  <span className="text-slate-900 font-semibold">{city.name}</span>
                  <span className="text-[10px] text-slate-500">{city.description}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Address Selection Fields */}
      <div className="p-4 bg-slate-50/40 border-b border-slate-200 flex flex-col gap-3 relative">
        <div className="absolute left-7 top-[40px] bottom-[40px] w-0.5 bg-slate-200 border-dashed border-l pointer-events-none" />

        {/* Pickup Landmark */}
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 flex items-center justify-center rounded-full bg-blue-50 text-blue-600 shrink-0 z-10 border border-blue-100">
            <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
          </div>
          <div className="flex-1">
            <label className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider block mb-1">Pickup Location</label>
            <select
              value={pickup?.id || ''}
              onChange={(e) => {
                const selected = currentCity.landmarks.find((l) => l.id === e.target.value);
                onSelectLocation('pickup', selected || null);
              }}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="" disabled>Choose pickup point...</option>
              {currentCity.landmarks.map((l) => (
                <option key={l.id} value={l.id} disabled={dropoff?.id === l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex justify-end pr-3 -my-1.5">
          <button
            onClick={handleSwap}
            disabled={!pickup && !dropoff}
            className="p-1.5 bg-white hover:bg-slate-50 text-slate-600 rounded-full border border-slate-200 disabled:opacity-50 transition shadow-sm"
            title="Swap locations"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dropoff Landmark */}
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 flex items-center justify-center rounded-full bg-red-50 text-red-600 shrink-0 z-10 border border-red-100">
            <div className="w-2.5 h-2.5 bg-red-600 rounded-full" />
          </div>
          <div className="flex-1">
            <label className="text-[10px] text-red-500 font-semibold uppercase tracking-wider block mb-1">Where to? (Dropoff)</label>
            <select
              value={dropoff?.id || ''}
              onChange={(e) => {
                const selected = currentCity.landmarks.find((l) => l.id === e.target.value);
                onSelectLocation('dropoff', selected || null);
              }}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-800 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            >
              <option value="" disabled>Choose destination...</option>
              {currentCity.landmarks.map((l) => (
                <option key={l.id} value={l.id} disabled={pickup?.id === l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Dynamic Surcharge Alert */}
      {isPeak && (
        <div className="mx-4 mt-3 p-2.5 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2 shadow-sm">
          <Zap className="w-4 h-4 text-amber-500 shrink-0 animate-pulse" />
          <div className="text-[11px] text-amber-800">
            <span className="font-semibold">Peak Surcharge Active:</span> High demand across {currentCity.name}. Fares are adjusted by 1.35x.
          </div>
        </div>
      )}

      {/* Ride/Vehicle Selection list */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
        {pickup && dropoff ? (
          <>
            <div className="flex justify-between items-center px-1 mb-1">
              <span className="text-xs text-slate-500 font-medium">Estimated Distance: <strong className="text-slate-800">{distance} km</strong></span>
              <span className="text-xs text-slate-500 font-medium">Trip Duration: <strong className="text-slate-800">{Math.round(distance * 2.2 + 4)} mins</strong></span>
            </div>

            {VEHICLE_OPTIONS.map((option) => {
              const fare = calculateFare(distance, option, peakMultiplier);
              const isSelected = selectedVehicle.type === option.type;
              
              return (
                <button
                  key={option.type}
                  onClick={() => onVehicleSelect(option)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-center gap-3 group relative ${
                    isSelected
                      ? 'bg-blue-50/50 border-blue-600 shadow-md shadow-blue-50'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  {/* Vehicle visual symbol */}
                  <span className="text-3xl filter drop-shadow select-none group-hover:scale-110 transition shrink-0">
                    {option.image}
                  </span>

                  {/* Vehicle details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-slate-950 font-display">{option.name}</span>
                      <span className="text-[10px] bg-slate-50 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                        👤 {option.capacity}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">{option.description}</div>
                    <div className="text-[10px] text-blue-600 font-bold mt-1">
                      Arriving in {option.etaMin} min{option.etaMin > 1 ? 's' : ''}
                    </div>
                  </div>

                  {/* Fare Display */}
                  <div className="text-right">
                    <div className="text-base font-bold text-slate-900 font-mono">
                      ₹{fare}
                    </div>
                    <div className="text-[9px] text-slate-400">incl. tax</div>
                  </div>
                </button>
              );
            })}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-12 px-4 text-slate-500 h-full">
            <div className="p-4 bg-slate-50 rounded-full border border-slate-200 mb-3 animate-pulse">
              <MapPin className="w-8 h-8 text-blue-500" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 mb-1 font-display">Set Your Trip Markers</h4>
            <p className="text-xs max-w-[240px] leading-relaxed">
              Select a pickup and dropoff point on the panel or click the nodes directly on the interactive city map to calculate best routing.
            </p>
          </div>
        )}
      </div>

      {/* Booking Action Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <button
          onClick={onConfirmRide}
          disabled={!pickup || !dropoff}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-100 text-white font-bold py-3.5 px-4 rounded-xl shadow-md shadow-blue-100 transition duration-200 flex items-center justify-center gap-2"
        >
          <span>Confirm {selectedVehicle.name}</span>
          <ChevronRight className="w-5 h-5" />
        </button>
        <div className="text-center text-[10px] text-slate-500 mt-2 flex items-center justify-center gap-1 font-medium">
          <Info className="w-3 h-3 text-blue-500" />
          Secure digital payment on arrival (UPI, Paytm, Cash)
        </div>
      </div>
    </div>
  );
}
