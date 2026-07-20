import React, { useState, useEffect } from 'react';
import { User, Phone, Mail, ShieldCheck, ArrowRight, MessageSquare, Key, Sparkles, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (profile: UserProfile) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [name, setName] = useState('Harsh Vardhan');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [email, setEmail] = useState('harshvardhan@gmail.com');
  
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showOtpBanner, setShowOtpBanner] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Auto-focus dynamic otp
  useEffect(() => {
    if (step === 'otp') {
      const randomOtp = Math.floor(1000 + Math.random() * 9000).toString();
      setGeneratedOtp(randomOtp);
      
      const timer = setTimeout(() => {
        setShowOtpBanner(true);
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Please enter your full name');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Please enter your mobile phone number');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address');
      return;
    }

    setErrorMessage('');
    setIsSending(true);

    // Simulate network delay
    setTimeout(() => {
      setIsSending(false);
      setStep('otp');
    }, 1200);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode === generatedOtp || otpCode === '1234') {
      setErrorMessage('');
      // Success! Pass profile up
      onLoginSuccess({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        savedPlaces: {
          home: 'Connaught Place, New Delhi',
          work: 'Gurugram CyberCity'
        }
      });
    } else {
      setErrorMessage('Invalid verification code. Please type the code shown in the SMS banner or "1234".');
    }
  };

  const handleAutoFillHarsh = () => {
    setName('Harsh Vardhan');
    setPhone('+91 98765 43210');
    setEmail('harshvardhan@gmail.com');
    setErrorMessage('');
  };

  const handleAutoFillAlok = () => {
    setName('Alok Sharma');
    setPhone('+91 99999 88888');
    setEmail('aloksharma12121@gmail.com');
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-6 md:p-12 relative overflow-hidden font-sans text-slate-800" id="vahan-login-gateway">
      {/* Background visual graphics */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-blue-600 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-indigo-600 blur-3xl" />
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Dynamic OTP Mock Notification Toast */}
      <AnimatePresence>
        {showOtpBanner && step === 'otp' && (
          <motion.div
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            className="fixed top-4 left-4 right-4 md:left-auto md:right-12 md:w-96 z-50 bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-slate-800 flex items-start gap-3.5"
            id="otp-sms-banner"
          >
            <div className="p-2 bg-blue-500/15 text-blue-400 rounded-xl shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">SMS MESSAGE • VAHAN SECURE</span>
                <span className="text-[9px] text-slate-500">Just Now</span>
              </div>
              <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                Your secure 4-digit VAHAN sign-in verification code is <strong className="text-blue-400 font-mono text-sm tracking-widest">{generatedOtp}</strong>. Valid for 5 minutes.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Brand Header */}
      <div className="flex items-center justify-between max-w-7xl mx-auto w-full z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-200">
            V
          </div>
          <div>
            <div className="text-base font-black tracking-wider text-slate-900 font-display">VAHAN</div>
            <div className="text-[9px] font-bold tracking-widest text-blue-600 uppercase">India's Smart Transit</div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full border border-blue-100">
          <ShieldCheck className="w-3.5 h-3.5" />
          PCI-DSS SECURITY COMPLIANT
        </div>
      </div>

      {/* Main Container Card */}
      <div className="flex-1 flex items-center justify-center py-10 z-10">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-xl relative overflow-hidden">
          
          <AnimatePresence mode="wait">
            {step === 'details' ? (
              /* STEP 1: LOGIN DETAILS INPUT */
              <motion.div
                key="step-details"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex flex-col gap-6"
              >
                <div>
                  <div className="flex items-center gap-2 text-blue-600 text-xs font-extrabold uppercase tracking-widest mb-1.5">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                    Premium Experience
                  </div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight font-display">
                    Welcome to Vahan India
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Sign in to book premium, high-speed on-demand cabs, autos, and motorbikes with secure digital payment receipts.
                  </p>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl font-medium leading-relaxed">
                    ⚠️ {errorMessage}
                  </div>
                )}

                <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
                  {/* Name Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setErrorMessage('');
                        }}
                        placeholder="e.g. Harsh Vardhan"
                        className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none transition"
                        required
                      />
                    </div>
                  </div>

                  {/* Phone Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Mobile Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          setErrorMessage('');
                        }}
                        placeholder="+91 Mobile number"
                        className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none transition"
                        required
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrorMessage('');
                        }}
                        placeholder="harshvardhan@gmail.com"
                        className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none transition"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSending}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-100 text-white font-bold py-3 rounded-xl text-xs mt-2 transition shadow-md shadow-blue-100 flex items-center justify-center gap-2 group"
                  >
                    <span>{isSending ? 'Sending Security Code...' : 'Get Instant Access (OTP)'}</span>
                    {!isSending && <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />}
                  </button>
                </form>

                {/* Quick Auto-fills for demo ease */}
                <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Demo User Accounts</div>
                  <div className="flex gap-2.5">
                    <button
                      onClick={handleAutoFillHarsh}
                      className={`flex-1 flex flex-col gap-0.5 p-2 rounded-xl text-left border transition text-xs ${
                        name === 'Harsh Vardhan'
                          ? 'border-blue-500 bg-blue-50/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <span className="font-bold text-slate-800">Harsh Vardhan</span>
                      <span className="text-[9px] text-slate-400">harshvardhan@gmail.com</span>
                    </button>
                    <button
                      onClick={handleAutoFillAlok}
                      className={`flex-1 flex flex-col gap-0.5 p-2 rounded-xl text-left border transition text-xs ${
                        name === 'Alok Sharma'
                          ? 'border-blue-500 bg-blue-50/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <span className="font-bold text-slate-800">Alok Sharma</span>
                      <span className="text-[9px] text-slate-400">aloksharma12121@gmail.com</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* STEP 2: VERIFY OTP SIGN IN */
              <motion.div
                key="step-otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-6"
              >
                <div>
                  <button
                    onClick={() => {
                      setStep('details');
                      setOtpCode('');
                      setErrorMessage('');
                      setShowOtpBanner(false);
                    }}
                    className="text-[10px] font-bold text-blue-600 hover:underline mb-3 uppercase tracking-wider block"
                  >
                    ← Back to edit account info
                  </button>
                  <h1 className="text-xl font-black text-slate-900 tracking-tight font-display">
                    Verification Required
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    We've sent a 4-digit security code to <strong className="text-slate-800">{phone}</strong>. Please enter it below.
                  </p>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl font-medium leading-relaxed">
                    ⚠️ {errorMessage}
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Enter OTP Security Pin</label>
                    <div className="relative">
                      <Key className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => {
                          setOtpCode(e.target.value.replace(/\D/g, ''));
                          setErrorMessage('');
                        }}
                        placeholder="e.g. 4-digit code"
                        className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm tracking-widest font-black text-center text-slate-900 focus:outline-none transition"
                        required
                        autoFocus
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs mt-2 transition shadow-md shadow-blue-100 flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Verify & Login Securely
                  </button>
                </form>

                <div className="text-center text-[10px] text-slate-400 leading-relaxed">
                  Haven't received the SMS code? Wait 1 minute or enter backup code <strong className="text-slate-600 font-mono">1234</strong> to bypass.
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Info bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-7xl mx-auto w-full border-t border-slate-200/60 pt-6 z-10 text-[10px] text-slate-400">
        <div>
          © {new Date().getFullYear()} VAHAN Technologies Private Limited. All rights reserved.
        </div>
        <div className="flex gap-4">
          <span className="hover:text-slate-600 transition cursor-pointer">Privacy Policy</span>
          <span>•</span>
          <span className="hover:text-slate-600 transition cursor-pointer">Terms of Service</span>
          <span>•</span>
          <span className="hover:text-slate-600 transition cursor-pointer">Support Helpdesk</span>
        </div>
      </div>
    </div>
  );
}
