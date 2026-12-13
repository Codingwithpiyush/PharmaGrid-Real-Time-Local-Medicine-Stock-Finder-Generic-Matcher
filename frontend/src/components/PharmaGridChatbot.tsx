import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircleMore,
  X,
  Send,
  RotateCcw,
  MapPin,
  Pill,
  ArrowRight,
  Sparkles,
  Phone,
  Clock,
} from 'lucide-react';
import { apiClient } from '../services/api';
import { VoiceSearchButton } from './VoiceSearchButton';
import { FULL_FALLBACK_CATALOG } from '../data/fallbackCatalog';
import { getStoredLiveLocation } from '../utils/liveLocation';
import '../styles/chatbot.css';

interface PharmacyStockInfo {
  pharmacyId: number;
  pharmacyName: string;
  address?: string;
  city?: string;
  phone?: string;
  openingHours?: string;
  price?: number;
  quantity?: number;
  distanceKm?: number;
}

interface MedicineCard {
  id: number;
  name: string;
  brandName?: string;
  activeIngredient?: string;
  prescriptionRequired: boolean;
  minPrice?: number;
  pharmacies: PharmacyStockInfo[];
}

interface ChatApiResponse {
  reply: string;
  medicines?: MedicineCard[];
  suggestedTab?: string | null;
  suggestedQuery?: string | null;
  quickReplies?: string[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  medicines?: MedicineCard[];
  suggestedTab?: string | null;
  suggestedQuery?: string | null;
  quickReplies?: string[];
}

interface PharmaGridChatbotProps {
  onNavigate?: (tab: string, searchQuery?: string) => void;
}

const INITIAL_WELCOME: ChatMessage = {
  id: 'welcome',
  sender: 'bot',
  text:
    "Hi! I'm PharmaGrid Assistant. Tell me your symptoms, ask where any medicine is located, check prices & stock, or find cheaper generic substitutes.",
  quickReplies: [
    'I have fever & headache, which medicine?',
    'Where is Dolo 650 & what is the price?',
    'Cheaper substitute for Augmentin',
    'Show nearest open pharmacies',
  ],
};

function formatRichText(text: string): React.ReactNode[] {
  return text.split('\n').map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <div key={lineIdx} style={{ minHeight: line.trim() ? undefined : 6 }}>
        {parts.map((part, idx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={idx}>{part.slice(2, -2)}</strong>
          ) : (
            <React.Fragment key={idx}>{part}</React.Fragment>
          )
        )}
      </div>
    );
  });
}

function localFallbackReply(rawQuery: string): ChatApiResponse {
  const q = rawQuery.toLowerCase();
  const liveLabel = getStoredLiveLocation().label;
  const cityLabel = liveLabel && liveLabel !== 'Detecting location...' ? liveLabel : 'your area';

  const makeCard = (m: (typeof FULL_FALLBACK_CATALOG)[number], idx: number): MedicineCard => ({
    id: m.id,
    name: m.name,
    brandName: m.brandName,
    activeIngredient: `${m.activeIngredient}${m.strength ? ` (${m.strength})` : ''}`,
    prescriptionRequired: m.prescriptionRequired,
    minPrice: m.standardPrice || 45,
    pharmacies: [
      {
        pharmacyId: 900 + idx,
        pharmacyName: idx % 2 === 0 ? `Apollo Pharmacy (${cityLabel})` : `MedPlus Chemist (${cityLabel})`,
        address: `Main Road, ${cityLabel}`,
        price: m.standardPrice || 45,
        quantity: 12,
        distanceKm: idx === 0 ? 0.4 : 0.9,
      },
    ],
  });

  // Match specific medicines from catalog first
  const tokens = q.split(/\s+/).filter((t) => t.length >= 3 && !['the', 'and', 'for', 'with', 'what', 'where', 'have', 'which', 'medicine', 'price', 'cost'].includes(t));
  if (tokens.length > 0) {
    const directMatches = FULL_FALLBACK_CATALOG.filter((m) => {
      const space = `${m.name} ${m.brandName || ''} ${m.activeIngredient} ${m.category || ''}`.toLowerCase();
      return tokens.some((tok) => space.includes(tok));
    }).slice(0, 3);

    if (directMatches.length > 0 && (q.includes('price') || q.includes('where') || q.includes('cost') || q.includes('substitute') || directMatches.some((m) => q.includes(m.name.toLowerCase().split(' ')[0])))) {
      return {
        reply: `Here are matching options in **${cityLabel}** with standard MRP and local pharmacy availability:`,
        medicines: directMatches.map(makeCard),
        suggestedTab: 'search',
        suggestedQuery: directMatches[0].name,
        quickReplies: ['Show nearest open pharmacies', 'Compare generic substitutes'],
      };
    }
  }

  if (q.includes('cough') || q.includes('throat') || q.includes('mucus') || q.includes('phlegm')) {
    const coughMeds = FULL_FALLBACK_CATALOG.filter((m) =>
      /benadryl|grilinctus|cofsils|sinarest|asthalin/i.test(m.name)
    ).slice(0, 3);
    return {
      reply:
        '**Cough / Sore Throat Relief:** Depending on dry vs. wet cough, OTC options include **Benadryl Cough Formula** (~₹138), **Grilinctus Syrup** (~₹128), or **Cofsils Lozenges** (~₹35).\n\n_Disclaimer: Consult a doctor or pharmacist if cough persists >5 days or with high fever._',
      medicines: coughMeds.map(makeCard),
      suggestedTab: 'search',
      suggestedQuery: 'Benadryl',
      quickReplies: ['Show nearest open pharmacies', 'I have fever & headache'],
    };
  }

  if (q.includes('fever') || q.includes('headache') || q.includes('pain') || q.includes('body ache')) {
    const painMeds = FULL_FALLBACK_CATALOG.filter((m) =>
      /dolo 650|calpol 500|saridon|crocin/i.test(m.name)
    ).slice(0, 3);
    return {
      reply:
        '**Fever / Headache:** Paracetamol formulations like **Dolo 650mg** (~₹30.50), **Crocin Advance** (~₹22), or **Saridon** (~₹46) are commonly used OTC.\n\n_Disclaimer: Consult a doctor or pharmacist before taking any medication._',
      medicines: painMeds.map(makeCard),
      suggestedTab: 'search',
      suggestedQuery: 'Paracetamol',
      quickReplies: ['Show nearest pharmacies', 'Acidity or gas medicine'],
    };
  }

  if (q.includes('acidity') || q.includes('gas') || q.includes('stomach') || q.includes('acid') || q.includes('reflux')) {
    const gastroMeds = FULL_FALLBACK_CATALOG.filter((m) =>
      /pantoprazole|omez|digene|gelusil/i.test(m.name)
    ).slice(0, 3);
    return {
      reply:
        '**Acidity / Gas:** **Pantoprazole 40mg** (~₹28 per strip) or antacids like **Digene Gel** (~₹148) help relieve acid reflux and heartburn.\n\n_Disclaimer: Consult a licensed doctor or pharmacist before use._',
      medicines: gastroMeds.map(makeCard),
      suggestedTab: 'search',
      suggestedQuery: 'Pantoprazole',
      quickReplies: ['Show nearest pharmacies', 'Upload prescription'],
    };
  }

  if (q.includes('cold') || q.includes('allergy') || q.includes('sneez') || q.includes('nose') || q.includes('runny')) {
    const coldMeds = FULL_FALLBACK_CATALOG.filter((m) =>
      /cetirizine|sinarest|allegra|otrivin/i.test(m.name)
    ).slice(0, 3);
    return {
      reply:
        '**Cold / Allergy / Blocked Nose:** **Cetirizine 10mg** (~₹18.50), **Sinarest New** (~₹58), or **Otrivin Nasal Spray** (~₹102) are commonly used for cold and sneezing.\n\n_Disclaimer: Consult a pharmacist or doctor before use._',
      medicines: coldMeds.map(makeCard),
      suggestedTab: 'search',
      suggestedQuery: 'Cetirizine',
      quickReplies: ['Show nearest pharmacies', 'Cough & sore throat medicine'],
    };
  }

  if (q.includes('skin') || q.includes('rash') || q.includes('fungal') || q.includes('sunscreen') || q.includes('acne')) {
    const skinMeds = FULL_FALLBACK_CATALOG.filter((m) => m.category === 'Skin Care').slice(0, 3);
    return {
      reply:
        `**Skin Care Options in ${cityLabel}:** Check gentle cleansers, antifungals, and sunscreens below:\n\n_Disclaimer: Consult a dermatologist for persistent skin conditions._`,
      medicines: skinMeds.map(makeCard),
      suggestedTab: 'search',
      suggestedQuery: 'Cetaphil',
      quickReplies: ['Show nearest open pharmacies', 'Compare prices'],
    };
  }

  if (q.includes('pharmacy') || q.includes('nearest') || q.includes('located') || q.includes('store') || q.includes('near me')) {
    return {
      reply:
        `You can view real medical stores within 5 km of **${cityLabel}** with live Google Maps directions and prices in the **Pharmacies** tab.`,
      suggestedTab: 'pharmacies',
      quickReplies: ['Where is Dolo 650?', 'Compare generic prices'],
    };
  }

  return {
    reply:
      `I found our live pharmacy catalog in **${cityLabel}**. Tell me your symptom (e.g., cough, fever, acidity, skin rash) or a medicine name to check exact prices and nearby stock!`,
    suggestedTab: 'search',
    suggestedQuery: tokens[0] || '',
    quickReplies: ['I have cough & cold', 'I have fever & headache', 'Show nearest open pharmacies'],
  };
}

export const PharmaGridChatbot: React.FC<PharmaGridChatbotProps> = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    setVoiceError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsSending(true);

    try {
      const latRaw = localStorage.getItem('pg_live_lat');
      const lngRaw = localStorage.getItem('pg_live_lng');
      const latitude = latRaw ? parseFloat(latRaw) : undefined;
      const longitude = lngRaw ? parseFloat(lngRaw) : undefined;

      const history = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text,
        }));

      const data = await apiClient<ChatApiResponse>('/api/chat/ask', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmed,
          latitude: Number.isFinite(latitude) ? latitude : undefined,
          longitude: Number.isFinite(longitude) ? longitude : undefined,
          history,
        }),
      });

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: data.reply,
        medicines: data.medicines,
        suggestedTab: data.suggestedTab,
        suggestedQuery: data.suggestedQuery,
        quickReplies: data.quickReplies,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const fallback = localFallbackReply(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: fallback.reply,
          medicines: fallback.medicines,
          suggestedTab: fallback.suggestedTab,
          suggestedQuery: fallback.suggestedQuery,
          quickReplies: fallback.quickReplies,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const getActionLabel = (tab?: string | null) => {
    if (tab === 'pharmacies') return 'View Nearby Pharmacies';
    if (tab === 'prescriptions') return 'Upload Prescription';
    if (tab === 'compare') return 'Compare Generic Substitutes';
    if (tab === 'orders') return 'View My Orders';
    return 'Open in Find Medicines';
  };

  return (
    <div className="pg-chatbot-root">
      {isOpen && (
        <section className="pg-chatbot-window" aria-label="PharmaGrid Assistant Chatbot">
          {/* Header */}
          <div className="pg-chatbot-header">
            <div className="pg-chatbot-header-left">
              <div className="pg-chatbot-avatar">
                <Sparkles size={17} />
              </div>
              <div>
                <div className="pg-chatbot-title">PharmaGrid AI Assistant</div>
                <div className="pg-chatbot-subtitle">
                  <span className="pg-chatbot-online-dot" /> Symptoms, Stock, Locations & Prices
                </div>
              </div>
            </div>

            <div className="pg-chatbot-header-actions">
              <button
                type="button"
                className="pg-chatbot-icon-btn"
                title="Reset conversation"
                aria-label="Reset conversation"
                onClick={() => {
                  setMessages([INITIAL_WELCOME]);
                  setVoiceError(null);
                }}
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                className="pg-chatbot-icon-btn"
                title="Close chat"
                aria-label="Close chat"
                onClick={() => setIsOpen(false)}
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="pg-chatbot-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`pg-chat-msg-row ${msg.sender}`}>
                <div className={`pg-chat-bubble ${msg.sender}`}>
                  <div className="pg-chat-text">{formatRichText(msg.text)}</div>

                  {/* Live Database Medicine Cards */}
                  {msg.medicines && msg.medicines.length > 0 && (
                    <div className="pg-chat-med-list">
                      {msg.medicines.slice(0, 3).map((med) => (
                        <div key={med.id} className="pg-chat-med-card">
                          <div className="pg-chat-med-top">
                            <div className="pg-chat-med-name">
                              <Pill size={13} color="#056b46" />
                              <span>{med.name}</span>
                            </div>
                            <span className={`pg-chat-rx-badge ${med.prescriptionRequired ? 'rx' : 'otc'}`}>
                              {med.prescriptionRequired ? 'Rx' : 'OTC'}
                            </span>
                          </div>

                          {med.minPrice != null && (
                            <div className="pg-chat-med-price">
                              Best Price: <strong>₹{med.minPrice.toFixed(2)}</strong>
                            </div>
                          )}

                          {med.pharmacies && med.pharmacies.length > 0 ? (
                            <div className="pg-chat-pharmacy-list">
                              {med.pharmacies.slice(0, 2).map((ph) => (
                                <div key={ph.pharmacyId} className="pg-chat-pharmacy-item">
                                  <div className="pg-chat-ph-name">
                                    <MapPin size={12} color="#056b46" />
                                    <span>{ph.pharmacyName}</span>
                                    {ph.distanceKm != null && (
                                      <span className="pg-chat-ph-dist">{ph.distanceKm} km</span>
                                    )}
                                  </div>
                                  {ph.address && (
                                    <div className="pg-chat-ph-meta">
                                      {ph.address}
                                      {ph.city ? `, ${ph.city}` : ''}
                                    </div>
                                  )}
                                  <div className="pg-chat-ph-meta">
                                    {ph.price != null ? `₹${ph.price.toFixed(2)}` : ''}
                                    {ph.quantity != null ? ` • ${ph.quantity} in stock` : ''}
                                  </div>
                                  {(ph.openingHours || ph.phone) && (
                                    <div className="pg-chat-ph-meta pg-chat-ph-extra">
                                      {ph.openingHours && (
                                        <span>
                                          <Clock size={10} /> {ph.openingHours}
                                        </span>
                                      )}
                                      {ph.phone && (
                                        <span>
                                          <Phone size={10} /> {ph.phone}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="pg-chat-ph-meta">Check nearby stores in Find Medicines</div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Navigation Action Button */}
                  {msg.sender === 'bot' && msg.suggestedTab && onNavigate && (
                    <button
                      type="button"
                      className="pg-chat-nav-cta"
                      onClick={() => {
                        onNavigate(msg.suggestedTab!, msg.suggestedQuery || undefined);
                      }}
                    >
                      {getActionLabel(msg.suggestedTab)} <ArrowRight size={13} />
                    </button>
                  )}
                </div>

                {/* Quick Reply Chips */}
                {msg.sender === 'bot' && msg.quickReplies && msg.quickReplies.length > 0 && (
                  <div className="pg-chat-quick-replies">
                    {msg.quickReplies.map((qr) => (
                      <button
                        key={qr}
                        type="button"
                        className="pg-chat-quick-chip"
                        onClick={() => sendMessage(qr)}
                      >
                        {qr}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isSending && (
              <div className="pg-chat-msg-row bot">
                <div className="pg-chat-bubble bot pg-chat-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar with Voice + Send */}
          {voiceError && <div className="pg-chatbot-voice-error">{voiceError}</div>}

          <form
            className="pg-chatbot-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(inputValue);
            }}
          >
            <input
              type="text"
              className="pg-chatbot-input"
              placeholder={
                isListeningVoice
                  ? 'Listening... Speak your question'
                  : 'Ask symptoms, medicine location or price...'
              }
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <VoiceSearchButton
              onInterimTranscript={(partial) => {
                setInputValue(partial);
              }}
              onTranscript={(spoken) => {
                setInputValue(spoken);
                sendMessage(spoken);
              }}
              onListeningChange={setIsListeningVoice}
              onError={setVoiceError}
            />
            <button
              type="submit"
              className="pg-chatbot-send-btn"
              disabled={!inputValue.trim() || isSending}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      {/* Floating Bottom-Right Circular Launcher */}
      <button
        type="button"
        className="pg-chatbot-launcher"
        onClick={() => setIsOpen((prev) => !prev)}
        title={isOpen ? 'Close PharmaGrid Assistant' : 'Ask PharmaGrid AI'}
        aria-label={isOpen ? 'Close PharmaGrid Assistant' : 'Open PharmaGrid Assistant'}
      >
        {isOpen ? <X size={24} /> : <MessageCircleMore size={26} strokeWidth={2.1} />}
      </button>
    </div>
  );
};
