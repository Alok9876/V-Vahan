import { useState, useEffect, useRef } from 'react';
import { Ride, ChatMessage } from '../types';
import { DRIVER_MESSAGES, RIDER_MESSAGES } from '../utils/mapUtils';
import { Send, Phone, MessageSquare, X, PhoneOff, PhoneCall, Volume2, User } from 'lucide-react';

interface ChatAndCallProps {
  ride: Ride;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onReceiveDriverMessage: (text: string) => void;
}

export default function ChatAndCall({
  ride,
  chatMessages,
  onSendMessage,
  onReceiveDriverMessage
}: ChatAndCallProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'none'>('none');
  const [inputText, setInputText] = useState('');
  
  // Call State Machine
  const [callState, setCallState] = useState<'idle' | 'ringing' | 'connected' | 'ended'>('idle');
  const [callDuration, setCallDuration] = useState(0);
  const [driverDialogue, setDriverDialogue] = useState('');
  const callTimerRef = useRef<NodeJS.Timeout | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto Scroll Chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab]);

  // Simulated Driver Auto-replies in chat
  const handleSendChat = () => {
    if (!inputText.trim()) return;
    
    const userText = inputText.trim();
    onSendMessage(userText);
    setInputText('');

    // Simulate driver typing after 2 seconds
    setTimeout(() => {
      let driverReply = '';
      const lower = userText.toLowerCase();

      if (lower.includes('kahan') || lower.includes('where')) {
        driverReply = "Bhaiya, location par hi khada hoon, check map.";
      } else if (lower.includes('coming') || lower.includes('aa raha')) {
        driverReply = "Theek hai sir, main thoda aage khada hoon. Green and yellow auto hai.";
      } else if (lower.includes('ac') || lower.includes('air conditioning')) {
        driverReply = "AC chalu hai bhaiya, tension mat lo.";
      } else if (lower.includes('cancel')) {
        driverReply = "Bhaiya, please don't cancel, reaching in 2 mins.";
      } else if (lower.includes('upi') || lower.includes('gpay') || lower.includes('paytm')) {
        driverReply = "Haan bhaiya, UPI chalta hai. QR code scan kar lena.";
      } else {
        driverReply = DRIVER_MESSAGES[Math.floor(Math.random() * DRIVER_MESSAGES.length)];
      }

      onReceiveDriverMessage(driverReply);
    }, 1800);
  };

  // Trigger Phone Call Simulator
  const handleStartCall = () => {
    setCallState('ringing');
    setCallDuration(0);
    setDriverDialogue('Calling driver...');

    // Simulate driver picks up after 2.5 seconds
    setTimeout(() => {
      setCallState('connected');
      setDriverDialogue("Haan bhaiya, namaskar. Location par hi aa raha hoon. Aap kahan par ho?");
      
      // Start call duration timer
      callTimerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);

      // Cycle dialogue after 6 seconds
      setTimeout(() => {
        setDriverDialogue("Bhaiya, main GPS location par hi hoon. Safdarjung hospital ke side mein green color ka auto hai, aa jao.");
      }, 6000);

      setTimeout(() => {
        setDriverDialogue("Sir, OTP ready rakhna ride start karne ke liye. Rasta bilkul clear hai.");
      }, 14000);

    }, 2500);
  };

  const handleEndCall = () => {
    if (callTimerRef.current) clearInterval(callTimerRef.current);
    setCallState('ended');
    setTimeout(() => {
      setCallState('idle');
    }, 1000);
  };

  // Format call duration (MM:SS)
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col w-full bg-slate-50 border-t border-slate-200" id="chat-call-simulation-board">
      {/* Mini Bar Actions */}
      <div className="flex items-center justify-between p-3 px-4 bg-white border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 overflow-hidden">
            {ride.driver?.avatar ? (
              <img src={ride.driver.avatar} alt="Driver" className="w-full h-full object-cover" />
            ) : (
              <User className="w-4 h-4 text-slate-500" />
            )}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-800">{ride.driver?.name}</div>
            <div className="text-[10px] text-slate-500 font-medium">Rating: ⭐{ride.driver?.rating} • Plate: {ride.driver?.licensePlate}</div>
          </div>
        </div>

        <div className="flex gap-2">
          {/* Audio Call Trigger */}
          <button
            onClick={handleStartCall}
            className="p-2.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-full border border-blue-100 transition"
            title="Call Driver"
          >
            <Phone className="w-4 h-4" />
          </button>

          {/* Chat Panel Toggle */}
          <button
            onClick={() => setActiveTab(activeTab === 'chat' ? 'none' : 'chat')}
            className={`p-2.5 rounded-full border transition relative ${
              activeTab === 'chat'
                ? 'bg-blue-50 text-blue-600 border-blue-200 shadow-sm'
                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 shadow-sm'
            }`}
            title="Chat with Driver"
          >
            <MessageSquare className="w-4 h-4" />
            {chatMessages.length > 0 && activeTab !== 'chat' && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-600 text-white font-black text-[9px] rounded-full flex items-center justify-center border border-white animate-pulse">
                {chatMessages.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Embedded Chat Pane */}
      {activeTab === 'chat' && (
        <div className="flex flex-col h-64 bg-slate-50 border-b border-slate-200">
          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5">
            {chatMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs">
                <p className="font-medium">No messages yet. Say Hello to start!</p>
                <div className="flex gap-1.5 mt-3">
                  {['I am waiting.', 'UPI okay?', 'AC on please.'].map(txt => (
                    <button
                      key={txt}
                      onClick={() => {
                        setInputText(txt);
                      }}
                      className="text-[10px] bg-white hover:bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200 transition shadow-sm"
                    >
                      "{txt}"
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chatMessages.map((msg) => {
                const isRider = msg.sender === 'rider';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[75%] ${isRider ? 'self-end items-end' : 'self-start items-start'}`}
                  >
                    <div
                      className={`px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                        isRider
                          ? 'bg-blue-600 text-white font-medium rounded-tr-none shadow-sm'
                          : 'bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono mt-0.5 px-1">{msg.timestamp}</span>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat input form */}
          <div className="p-2.5 px-3 border-t border-slate-200 bg-white flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendChat();
              }}
              placeholder="Message your driver..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleSendChat}
              disabled={!inputText.trim()}
              className="p-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-full transition shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* FULL SCREEN CALL OVERLAY SIMULATOR */}
      {callState !== 'idle' && (
        <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col items-center justify-between p-8 text-center animate-fade-in text-slate-800">
          
          {/* Calling Header */}
          <div className="flex flex-col items-center gap-2 mt-12">
            <div className="px-3 py-1 bg-blue-50 border border-blue-100 rounded-full flex items-center gap-1.5 text-[10px] text-blue-600 font-bold uppercase tracking-widest mb-4">
              <Volume2 className="w-3.5 h-3.5" />
              Secure VoIP call (G.711)
            </div>
            
            {/* Pulsing Avatar Frame */}
            <div className="relative mb-4">
              <div className="absolute inset-0 rounded-full bg-blue-100 scale-125 animate-ping" />
              <div className="w-24 h-24 rounded-full border-2 border-blue-200 overflow-hidden relative z-10 shadow-xl bg-white">
                {ride.driver?.avatar ? (
                  <img src={ride.driver.avatar} alt="Driver" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                    <User className="w-8 h-8 text-slate-400" />
                  </div>
                )}
              </div>
            </div>

            <h3 className="text-xl font-bold text-slate-900">{ride.driver?.name}</h3>
            <span className="text-xs font-mono text-slate-500 font-medium">
              {callState === 'ringing' ? 'Ringing...' : `Connected • ${formatTime(callDuration)}`}
            </span>
          </div>

          {/* Interactive Live Talk Subtitles Box (Captions of Driver audio) */}
          <div className="w-full max-w-sm p-4.5 bg-slate-50 border border-slate-200 rounded-xl my-4 flex flex-col gap-2 shadow-xl">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold text-left">Live Transcript (English / Hindi)</div>
            <div className="text-sm font-medium text-slate-700 italic text-left leading-relaxed animate-fade-in font-sans">
              "{driverDialogue}"
            </div>
          </div>

          {/* Call Controls Footer */}
          <div className="flex flex-col items-center gap-4 mb-12">
            {callState === 'ringing' ? (
              <div className="flex gap-6">
                {/* Accept Call */}
                <button
                  onClick={() => setCallState('connected')}
                  className="w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-100 hover:scale-105 transition animate-bounce"
                >
                  <PhoneCall className="w-6 h-6" />
                </button>
                {/* Reject Call */}
                <button
                  onClick={handleEndCall}
                  className="w-16 h-16 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-red-100 hover:scale-105 transition"
                >
                  <PhoneOff className="w-6 h-6" />
                </button>
              </div>
            ) : (
              /* End Call only */
              <button
                onClick={handleEndCall}
                className="w-16 h-16 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-red-100 hover:scale-110 transition duration-200"
              >
                <PhoneOff className="w-6 h-6 animate-pulse" />
              </button>
            )}
            <span className="text-[10px] text-slate-400 font-medium">All VoIP calls are secure & encrypted</span>
          </div>
        </div>
      )}
    </div>
  );
}
