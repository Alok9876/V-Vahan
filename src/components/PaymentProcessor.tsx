import { useState, useEffect } from 'react';
import { Ride } from '../types';
import { generateTxnId } from '../utils/mapUtils';
import { CreditCard, Smartphone, CheckCircle2, Wallet, DollarSign, ArrowLeft, ArrowRight, ShieldCheck, Key, Zap } from 'lucide-react';

interface PaymentProcessorProps {
  ride: Ride;
  walletBalance: number;
  onUpdateWalletBalance: (newBalance: number) => void;
  onPaymentComplete: (method: 'upi' | 'wallet' | 'cash', details: any) => void;
}

export default function PaymentProcessor({
  ride,
  walletBalance,
  onUpdateWalletBalance,
  onPaymentComplete
}: PaymentProcessorProps) {
  const [selectedChannel, setSelectedChannel] = useState<'upi' | 'wallet' | 'cash' | null>(null);
  const [upiSubChannel, setUpiSubChannel] = useState<'gpay' | 'phonepe' | 'paytm' | 'qr' | null>(null);
  
  // States for sub-flows
  const [pinInput, setPinInput] = useState('');
  const [paymentState, setPaymentState] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Wallet Specific States
  const [isAddingMoney, setIsAddingMoney] = useState(false);
  const [addAmount, setAddAmount] = useState('500');

  // Trigger simulated payment processing
  const startPaymentProcessing = (channel: 'upi' | 'wallet' | 'cash', subChannelDetails: any) => {
    setPaymentState('processing');
    setErrorMessage('');
    
    let delay = 2000;
    if (channel === 'wallet') {
      setStatusMessage('Deducting from Paytm Wallet...');
    } else if (channel === 'upi') {
      setStatusMessage(`Authorizing via Secure UPI Gateway...`);
    } else {
      setStatusMessage('Notifying driver of Cash payment...');
      delay = 1200;
    }

    setTimeout(() => {
      if (channel === 'wallet' && walletBalance < ride.fare) {
        setPaymentState('failed');
        setErrorMessage('Insufficient wallet balance. Please add money to your wallet or choose another payment method.');
        return;
      }

      if (channel === 'wallet') {
        onUpdateWalletBalance(walletBalance - ride.fare);
      }

      setPaymentState('success');
      setStatusMessage('Payment Securely Verified!');
      
      const txnId = generateTxnId();
      const completedAt = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

      setTimeout(() => {
        onPaymentComplete(channel, {
          provider: subChannelDetails.provider || 'custom_upi',
          txnId,
          completedAt,
          upiId: subChannelDetails.upiId || 'rider@okaxis',
          walletName: channel === 'wallet' ? 'Paytm Wallet' : undefined
        });
      }, 1500);

    }, delay);
  };

  // Handle PIN numeric entry
  const handlePinNum = (num: number) => {
    if (pinInput.length < 6) {
      setPinInput(prev => prev + num);
    }
  };

  const handlePinDelete = () => {
    setPinInput(prev => prev.slice(0, -1));
  };

  const handleUpiSubmit = () => {
    if (pinInput.length < 4) {
      setErrorMessage('Please enter your 4 or 6-digit secure UPI PIN');
      return;
    }
    startPaymentProcessing('upi', { provider: upiSubChannel, upiId: 'user@okhdfcbank' });
  };

  // Add mock money to wallet balance
  const handleAddMoney = () => {
    const amt = parseFloat(addAmount);
    if (!isNaN(amt) && amt > 0) {
      onUpdateWalletBalance(walletBalance + amt);
      setIsAddingMoney(false);
    }
  };

  // Reset helper
  const handleBack = () => {
    if (upiSubChannel) {
      setUpiSubChannel(null);
      setPinInput('');
      setErrorMessage('');
    } else if (selectedChannel) {
      setSelectedChannel(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-800 p-6 max-w-lg mx-auto border-x border-slate-200" id="payment-processor-module">
      {/* Top Header */}
      {paymentState === 'idle' && (
        <div className="flex items-center gap-2 mb-6">
          {selectedChannel && (
            <button onClick={handleBack} className="p-1 hover:bg-slate-100 rounded transition text-slate-500 hover:text-slate-800">
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-display">Secure Payment Checkout</h2>
            <p className="text-xs text-slate-500 font-medium">Integrated with Indian Banks & Wallets</p>
          </div>
        </div>
      )}

      {/* Main Payment States */}
      {paymentState === 'idle' ? (
        <div className="flex-1 flex flex-col gap-6">
          {/* Price Overview Card */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 font-medium">Final Ride Bill</div>
              <div className="text-2xl font-black text-slate-900 font-display mt-1">₹{ride.fare}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Route: {ride.pickup.name} → {ride.dropoff.name}</div>
            </div>
            <div className="px-3 py-1 bg-blue-50 border border-blue-100 text-blue-700 text-xs rounded-full font-bold">
              Tax Included
            </div>
          </div>

          {/* CHOOSE METHOD OVERVIEW */}
          {!selectedChannel ? (
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Choose Payment Method</h3>
              
              {/* UPI Option */}
              <button
                onClick={() => setSelectedChannel('upi')}
                className="w-full bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-slate-300 p-4 rounded-xl flex items-center justify-between transition group shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg group-hover:scale-105 transition border border-blue-100">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-slate-900">Instant UPI Pay</div>
                    <div className="text-[11px] text-slate-500">GPay, PhonePe, Paytm, QR scan</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-800 transition" />
              </button>

              {/* Digital Wallet Option */}
              <button
                onClick={() => setSelectedChannel('wallet')}
                className="w-full bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-slate-300 p-4 rounded-xl flex items-center justify-between transition group shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg group-hover:scale-105 transition border border-indigo-100">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-slate-900">Digital Wallets</div>
                    <div className="text-[11px] text-slate-500">Paytm Balance: <strong className="text-indigo-600 font-mono">₹{walletBalance}</strong></div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-800 transition" />
              </button>

              {/* Cash option */}
              <button
                onClick={() => setSelectedChannel('cash')}
                className="w-full bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-slate-300 p-4 rounded-xl flex items-center justify-between transition group shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg group-hover:scale-105 transition border border-emerald-100">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-slate-900">Cash Payment</div>
                    <div className="text-[11px] text-slate-500">Pay cash directly to the driver</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-800 transition" />
              </button>
            </div>
          ) : selectedChannel === 'upi' && !upiSubChannel ? (
            /* UPI APP SELECTION PANEL */
            <div className="flex flex-col gap-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Select UPI App</h3>
              <div className="grid grid-cols-2 gap-3">
                {/* Google Pay */}
                <button
                  onClick={() => setUpiSubChannel('gpay')}
                  className="bg-white hover:bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-slate-300 flex flex-col items-center gap-2 text-center transition shadow-sm"
                >
                  <span className="text-3xl">🔵</span>
                  <span className="text-xs font-bold text-slate-800">Google Pay</span>
                </button>

                {/* PhonePe */}
                <button
                  onClick={() => setUpiSubChannel('phonepe')}
                  className="bg-white hover:bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-slate-300 flex flex-col items-center gap-2 text-center transition shadow-sm"
                >
                  <span className="text-3xl">🟣</span>
                  <span className="text-xs font-bold text-slate-800">PhonePe</span>
                </button>

                {/* Paytm UPI */}
                <button
                  onClick={() => setUpiSubChannel('paytm')}
                  className="bg-white hover:bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-slate-300 flex flex-col items-center gap-2 text-center transition shadow-sm"
                >
                  <span className="text-3xl">🔵</span>
                  <span className="text-xs font-bold text-slate-800">Paytm UPI</span>
                </button>

                {/* QR Code Scan */}
                <button
                  onClick={() => setUpiSubChannel('qr')}
                  className="bg-white hover:bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-slate-300 flex flex-col items-center gap-2 text-center transition animate-pulse shadow-sm"
                >
                  <span className="text-3xl">🔲</span>
                  <span className="text-xs font-bold text-slate-800">Show UPI QR</span>
                </button>
              </div>
            </div>
          ) : selectedChannel === 'upi' && upiSubChannel === 'qr' ? (
            /* UPI MERCHANDISE QR CODE RENDER */
            <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-slate-200 rounded-xl text-center gap-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">UPI Dynamic QR Code</div>
              
              {/* Realistic QR Frame */}
              <div className="p-4 bg-white rounded-xl shadow-lg border border-slate-100 flex items-center justify-center relative">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                    `upi://pay?pa=vahan.upi@hdfcbank&pn=VahanRide&am=${ride.fare}&cu=INR&tn=RideBooking`
                  )}`}
                  alt="UPI QR Code"
                  referrerPolicy="no-referrer"
                  className="w-40 h-40"
                />
                <div className="absolute inset-0 bg-transparent flex items-center justify-center pointer-events-none">
                  {/* Mock UPI logo center badge */}
                  <div className="bg-slate-900 text-[10px] text-white px-2 py-0.5 rounded font-black tracking-wide border-2 border-white">
                    UPI
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm font-bold text-slate-900 font-mono">₹{ride.fare}</div>
                <div className="text-[10px] text-slate-500 mt-1">Scan using BHIM, GPay, PhonePe, or Paytm App</div>
              </div>

              <button
                onClick={() => startPaymentProcessing('upi', { provider: 'qr', upiId: 'merchant@bhim' })}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg text-xs mt-2 transition shadow-md shadow-blue-100"
              >
                I have Scanned & Paid
              </button>
            </div>
          ) : selectedChannel === 'upi' && upiSubChannel ? (
            /* SECURE INTERACTIVE PIN INPUT WINDOW */
            <div className="flex-1 flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden p-5">
              <div className="text-center mb-4">
                <div className="flex items-center justify-center gap-1.5 text-blue-600 text-xs font-bold uppercase tracking-wider mb-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  National Payments Corp of India
                </div>
                <div className="text-[11px] text-slate-500 font-medium">Debit Account: **** 9381</div>
                <div className="text-sm font-bold text-slate-700 mt-1">Paying <span className="text-slate-900 font-mono font-black text-base">₹{ride.fare}</span> to Vahan India</div>
              </div>

              {/* Bullet Circles for PIN code */}
              <div className="flex justify-center gap-3.5 my-4">
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <div
                    key={idx}
                    className={`w-4.5 h-4.5 rounded-full border-2 transition ${
                      pinInput.length > idx
                        ? 'bg-blue-600 border-blue-500 scale-110 shadow-md shadow-blue-50'
                        : 'border-slate-300 bg-slate-50'
                    }`}
                  />
                ))}
              </div>

              {errorMessage && (
                <div className="text-red-500 text-[10px] text-center mb-2 font-semibold">
                  ⚠️ {errorMessage}
                </div>
              )}

              {/* Dedicated Custom Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2.5 max-w-[280px] mx-auto mt-auto">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    onClick={() => handlePinNum(num)}
                    className="h-12 w-16 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl flex items-center justify-center border border-slate-200 transition"
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={handlePinDelete}
                  className="h-12 w-16 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold text-xs rounded-xl flex items-center justify-center transition border border-slate-100"
                >
                  Clear
                </button>
                <button
                  onClick={() => handlePinNum(0)}
                  className="h-12 w-16 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 font-bold text-lg rounded-xl flex items-center justify-center border border-slate-200 transition"
                >
                  0
                </button>
                <button
                  onClick={handleUpiSubmit}
                  className="h-12 w-16 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm rounded-xl flex items-center justify-center shadow-md shadow-blue-100 transition"
                >
                  ✓
                </button>
              </div>
            </div>
          ) : (
            /* WALLET PAYMENT WINDOW */
            <div className="flex flex-col gap-5">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-indigo-600" />
                    <div>
                      <div className="text-xs text-slate-500">Linked Paytm Wallet</div>
                      <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">₹{walletBalance}</div>
                    </div>
                  </div>
                  
                  {!isAddingMoney && (
                    <button
                      onClick={() => setIsAddingMoney(true)}
                      className="text-xs bg-white hover:bg-slate-50 text-indigo-600 font-bold px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm transition"
                    >
                      + Add Money
                    </button>
                  )}
                </div>

                {isAddingMoney && (
                  <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col gap-3">
                    <div className="text-xs font-semibold text-slate-700">Add Money to Paytm Wallet</div>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-xs">₹</span>
                        <input
                          type="number"
                          value={addAmount}
                          onChange={(e) => setAddAmount(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-3 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <button
                        onClick={handleAddMoney}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-lg transition"
                      >
                        Recharge
                      </button>
                    </div>
                    <div className="flex gap-2">
                      {['200', '500', '1000'].map(val => (
                        <button
                          key={val}
                          onClick={() => setAddAmount(val)}
                          className="text-xs bg-white hover:bg-slate-50 text-slate-600 px-2.5 py-1 rounded border border-slate-200"
                        >
                          +₹{val}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-lg font-medium leading-relaxed">
                  ⚠️ {errorMessage}
                </div>
              )}

              <button
                onClick={() => startPaymentProcessing('wallet', { provider: 'paytm' })}
                disabled={walletBalance < ride.fare || isAddingMoney}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-100 text-white font-bold py-3.5 rounded-xl transition shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
              >
                <span>Pay ₹{ride.fare} from Paytm Wallet</span>
              </button>
            </div>
          )}

          {selectedChannel === 'cash' && (
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl text-center flex flex-col gap-4 shadow-sm">
              <span className="text-4xl">💵</span>
              <div>
                <h4 className="font-bold text-slate-900 text-base font-display">Hand Cash to Driver</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto leading-relaxed">
                  Please hand exactly <strong className="text-emerald-600 font-mono text-sm font-bold">₹{ride.fare}</strong> in cash to {ride.driver?.name} upon finishing the trip.
                </p>
              </div>
              <button
                onClick={() => startPaymentProcessing('cash', {})}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg text-sm transition shadow-md shadow-blue-100"
              >
                Confirm Cash Handover
              </button>
            </div>
          )}
        </div>
      ) : (
        /* TRANSITIONAL LOADER & SUCCESS SCREENS */
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-6">
          {paymentState === 'processing' && (
            <>
              <div className="relative">
                {/* Simulated circular dynamic loader */}
                <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-blue-600 animate-pulse" />
                </div>
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">{statusMessage}</h3>
                <p className="text-[11px] text-slate-400 mt-1 animate-pulse font-medium">This is a highly secured payment terminal. Do not close or refresh.</p>
              </div>
            </>
          )}

          {paymentState === 'success' && (
            <>
              <div className="p-4 bg-blue-50 rounded-full border border-blue-100 text-blue-600 animate-bounce">
                <CheckCircle2 className="w-14 h-14" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 font-display">{statusMessage}</h3>
                <p className="text-xs text-slate-500 mt-1 font-medium">Transaction Authorized & Logged</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-left w-full max-w-[240px] shadow-sm">
                <div className="text-[10px] text-slate-500 font-medium">Transferred Sum</div>
                <div className="text-base font-black text-slate-900 font-mono mt-0.5">₹{ride.fare}</div>
                <div className="text-[9px] text-slate-400 mt-1.5 uppercase font-mono">ID: {generateTxnId().slice(0, 10)}...</div>
              </div>
            </>
          )}

          {paymentState === 'failed' && (
            <>
              <span className="text-5xl">❌</span>
              <div>
                <h3 className="text-base font-bold text-red-500 font-display">Payment Unsuccessful</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-[260px] leading-relaxed">{errorMessage}</p>
              </div>
              <button
                onClick={() => {
                  setPaymentState('idle');
                  setSelectedChannel(null);
                  setUpiSubChannel(null);
                }}
                className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-xs rounded-lg transition text-slate-700 font-bold border border-slate-200"
              >
                Try Another Method
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
