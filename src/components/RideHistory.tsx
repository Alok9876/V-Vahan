import { Ride } from '../types';
import { Calendar, Trash2, MapPin, Receipt, Star, Sparkles, Clock, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

interface RideHistoryProps {
  rides: Ride[];
  onClearHistory: () => void;
  onClose: () => void;
}

export default function RideHistory({ rides, onClearHistory, onClose }: RideHistoryProps) {
  const [selectedRide, setSelectedRide] = useState<Ride | null>(rides[0] || null);
  const [filterCity, setFilterCity] = useState<string>('all');

  // Filter rides list
  const filteredRides = rides.filter(r => {
    if (filterCity === 'all') return true;
    return r.cityId === filterCity;
  });

  return (
    <div className="flex flex-col h-full bg-slate-50 border-r border-slate-200 text-slate-800" id="ride-history-log">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2 text-slate-900 font-display">
            <Clock className="w-4 h-4 text-blue-600" />
            Your Ride History
          </h2>
          <p className="text-[10px] text-slate-500 font-medium">Past booking invoices & payments</p>
        </div>
        <div className="flex gap-2">
          {rides.length > 0 && (
            <button
              onClick={() => {
                if (confirm('Are you sure you want to clear your ride history? This is irreversible.')) {
                  onClearHistory();
                  setSelectedRide(null);
                }
              }}
              className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg border border-red-100 transition"
              title="Clear all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm transition"
          >
            Close
          </button>
        </div>
      </div>

      {/* Filter Cities Bar */}
      {rides.length > 0 && (
        <div className="p-2.5 px-4 bg-slate-100/50 border-b border-slate-200 flex items-center justify-between gap-2">
          <label className="text-[10px] text-slate-500 font-bold uppercase shrink-0">City:</label>
          <select
            value={filterCity}
            onChange={(e) => setFilterCity(e.target.value)}
            className="bg-white text-xs border border-slate-200 rounded px-2.5 py-1 text-slate-800 focus:outline-none focus:border-blue-500 font-medium shadow-sm"
          >
            <option value="all">All Cities</option>
            <option value="delhi">Delhi NCR</option>
            <option value="mumbai">Mumbai</option>
            <option value="bangalore">Bengaluru</option>
            <option value="hyderabad">Hyderabad</option>
            <option value="pune">Pune</option>
          </select>
        </div>
      )}

      {/* Content split pane */}
      {filteredRides.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
          <span className="text-4xl mb-3">🚖</span>
          <h4 className="font-bold text-slate-800 text-sm">No Rides Logged</h4>
          <p className="text-[11px] text-slate-500 mt-1 max-w-[200px] leading-relaxed">Book and complete your first ride to see invoice tax receipts stored here!</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Active selected receipt browser (overhead card) */}
          {selectedRide && (
            <div className="p-4 bg-slate-100/50 border-b border-slate-200 flex-1 overflow-y-auto">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3.5 max-w-sm mx-auto shadow-md relative overflow-hidden">
                {/* Decorative PDF watermark */}
                <div className="absolute -right-6 -bottom-6 text-slate-200/20 text-7xl font-bold select-none rotate-12 uppercase font-display">
                  INVOICE
                </div>

                {/* TAX RECEIPT TITLE */}
                <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-xs font-black tracking-wider text-slate-500 uppercase">VAHAN TAX INVOICE</h3>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {selectedRide.id}</div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-blue-600" />
                </div>

                {/* Route logs */}
                <div className="flex flex-col gap-2 relative">
                  <div className="absolute left-1.5 top-2.5 bottom-2.5 w-0.5 bg-slate-200 border-dashed border-l" />
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-600 rounded-full shrink-0 z-10 border border-white shadow-sm" />
                    <div className="text-[11px] text-slate-700 truncate"><span className="text-slate-400 font-medium">From: </span>{selectedRide.pickup.name}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full shrink-0 z-10 border border-white shadow-sm" />
                    <div className="text-[11px] text-slate-700 truncate"><span className="text-slate-400 font-medium">To: </span>{selectedRide.dropoff.name}</div>
                  </div>
                </div>

                {/* Driver Summary */}
                <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200/60">
                  <div className="flex items-center gap-2">
                    <img src={selectedRide.driver?.avatar} alt="Driver" className="w-7 h-7 rounded-full object-cover border border-slate-200" />
                    <div>
                      <div className="text-[10px] font-bold text-slate-800">{selectedRide.driver?.name}</div>
                      <div className="text-[9px] text-slate-500 font-mono font-medium">{selectedRide.driver?.licensePlate}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] text-slate-400 font-semibold">Vehicle</div>
                    <div className="text-[10px] font-bold text-slate-600">{selectedRide.driver?.vehicleName}</div>
                  </div>
                </div>

                {/* Itemized charges */}
                <div className="flex flex-col gap-1.5 text-xs font-medium border-t border-b border-slate-100 py-3">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Distance Charges ({selectedRide.distance} km)</span>
                    <span className="font-mono text-slate-700">₹{Math.round(selectedRide.fare * 0.75)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Base Fare & CGST/SGST</span>
                    <span className="font-mono text-slate-700">₹{Math.round(selectedRide.fare * 0.15)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Platform Convenience Fee</span>
                    <span className="font-mono text-slate-700">₹{Math.round(selectedRide.fare * 0.10)}</span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-bold text-sm mt-1.5 font-display">
                    <span>Total Amount Charged</span>
                    <span className="font-mono text-blue-600 font-black">₹{selectedRide.fare}</span>
                  </div>
                </div>

                {/* Payment logs */}
                <div className="text-[10px] text-slate-500 flex justify-between items-center bg-slate-50 p-2 rounded border border-slate-200/40">
                  <div>
                    <span className="font-semibold text-slate-400">Paid via: </span>
                    <span className="uppercase text-slate-600 font-bold">{selectedRide.paymentMethod}</span>
                  </div>
                  {selectedRide.paymentDetails?.txnId && (
                    <div className="font-mono text-[9px] text-slate-400 truncate max-w-[150px]">
                      Txn: {selectedRide.paymentDetails.txnId}
                    </div>
                  )}
                </div>

                {/* Stars/Review Rating Display */}
                {selectedRide.rating && (
                  <div className="flex items-center justify-center gap-1 bg-yellow-500/5 border border-yellow-500/10 py-1.5 rounded-lg">
                    <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                    <span className="text-xs text-yellow-700 font-bold">You rated the driver {selectedRide.rating} / 5</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Trips Directory Scroll list */}
          <div className="h-52 overflow-y-auto border-t border-slate-200 bg-white px-3 py-2 flex flex-col gap-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">Recorded Bookings ({filteredRides.length})</div>
            {filteredRides.map((ride) => {
              const isSelected = selectedRide?.id === ride.id;
              return (
                <button
                  key={ride.id}
                  onClick={() => setSelectedRide(ride)}
                  className={`w-full text-left p-2.5 rounded-lg border transition flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-blue-50/50 border-blue-500 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-slate-800 truncate max-w-[180px]">{ride.pickup.name} → {ride.dropoff.name}</span>
                      <span className="text-[10px] text-blue-600 font-mono font-bold">₹{ride.fare}</span>
                    </div>
                    <div className="text-[9px] text-slate-500 flex items-center gap-1.5 font-medium">
                      <span>{ride.createdAt}</span>
                      <span>•</span>
                      <span className="uppercase font-bold text-slate-600">{ride.vehicleType}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
