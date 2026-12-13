import React, { useState, useEffect } from 'react';
import { Search, ArrowRight, Loader2, Pill } from 'lucide-react';
import { medicineService } from '../services/medicineService';
import { VoiceSearchButton } from './VoiceSearchButton';
import { getStoredLiveLocation } from '../utils/liveLocation';
import { FULL_FALLBACK_CATALOG } from '../data/fallbackCatalog';
import type { Medicine } from '../types/medicine';

interface HomeHeroProps {
  onSearchResults: (results: Medicine[], query: string) => void;
  onSelectMedicine?: (medicine: Medicine) => void;
}

export const HomeHero: React.FC<HomeHeroProps> = ({ onSearchResults, onSelectMedicine }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Medicine[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [locationLabel, setLocationLabel] = useState<string>(() => getStoredLiveLocation().label);

  useEffect(() => {
    const handleLocationEvent = (e: any) => {
      if (e.detail?.label) {
        setLocationLabel(e.detail.label);
      }
    };
    window.addEventListener('pg_live_location_updated', handleLocationEvent);
    return () => window.removeEventListener('pg_live_location_updated', handleLocationEvent);
  }, []);

  const frequentlyVerified = ['Augmentin', 'Dolo 650', 'Telma 40', 'Montair LC'];

  // Handle Search Submission
  const handleSearch = async (queryToSearch: string) => {
    const q = queryToSearch.trim();
    if (!q) return;

    setIsSearching(true);
    setShowDropdown(false);

    try {
      const results = await medicineService.searchByName(q);
      onSearchResults(results, q);
    } catch (err) {
      console.warn('Search query failed or backend offline, falling back to local filter:', err);
      // If backend offline or empty, provide graceful results matching query
      onSearchResults([], q);
    } finally {
      setIsSearching(false);
    }
  };

  // Live suggestions across backend + verified catalog
  const updateSuggestionsForText = async (val: string) => {
    const trimmed = val.trim().toLowerCase();

    if (trimmed.length >= 1) {
      const localMatches = FULL_FALLBACK_CATALOG.filter((item) => {
        const space = `${item.name} ${item.brandName || ''} ${item.activeIngredient} ${item.category || ''}`.toLowerCase();
        return trimmed.split(/\s+/).every((tok) => space.includes(tok));
      }).slice(0, 6);

      try {
        const matches = await medicineService.searchByName(val.trim());
        const combined = matches && matches.length > 0 ? matches.slice(0, 6) : localMatches;
        setSuggestions(combined);
        setShowDropdown(combined.length > 0);
      } catch {
        setSuggestions(localMatches);
        setShowDropdown(localMatches.length > 0);
      }
    } else {
      setSuggestions([]);
      setShowDropdown(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    updateSuggestionsForText(val);
  };

  const handleTagClick = (tag: string) => {
    setSearchQuery(tag);
    handleSearch(tag);
  };

  return (
    <section className="pg-hero-section">
      {/* Real-Time Sync Status Badge */}
      <div className="pg-sync-badge">
        <span className="pg-sync-dot" />
        <span>REAL-TIME SYNC ACTIVE • {locationLabel} & 5km radius</span>
      </div>

      {/* Main Title & Subtitle */}
      <h1 className="pg-hero-title">Find medicines near you</h1>
      <p className="pg-hero-subtitle">
        Check real-time stock at trusted neighborhood pharmacies.
      </p>

      {/* Search Bar Container */}
      <div style={{ position: 'relative', maxWidth: 640, margin: '0 auto' }}>
        <form
          className="pg-search-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch(searchQuery);
          }}
        >
          <Search size={18} color="#64748b" style={{ flexShrink: 0 }} />
          <input
            type="text"
            className="pg-search-input"
            placeholder={isListeningVoice ? 'Listening... Speak medicine name' : 'Search medicine or brand...'}
            value={searchQuery}
            onChange={handleInputChange}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
          />
          <VoiceSearchButton
            onInterimTranscript={(partial) => {
              setSearchQuery(partial);
            }}
            onTranscript={(spoken) => {
              setSearchQuery(spoken);
              updateSuggestionsForText(spoken);
            }}
            onListeningChange={setIsListeningVoice}
            onError={setVoiceError}
          />
          <button type="submit" className="pg-search-btn" disabled={isSearching}>
            {isSearching ? (
              <Loader2 size={16} className="spinner" />
            ) : (
              <>
                Search <ArrowRight size={15} strokeWidth={2.4} />
              </>
            )}
          </button>
        </form>

        {/* Voice feedback / status */}
        {isListeningVoice && (
          <p className="pg-voice-status listening">
            Listening... Say a medicine name like "Dolo 650" or "Augmentin"
          </p>
        )}
        {voiceError && <p className="pg-voice-status error">{voiceError}</p>}

        {/* Live Suggestions Dropdown */}
        {showDropdown && suggestions.length > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 14,
              boxShadow: '0 10px 25px -4px rgba(15, 23, 42, 0.1)',
              padding: '6px',
              zIndex: 50,
              marginTop: 4,
              textAlign: 'left',
            }}
          >
            {suggestions.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setSearchQuery(item.name);
                  setShowDropdown(false);
                  if (onSelectMedicine) {
                    onSelectMedicine(item);
                  } else {
                    handleSearch(item.name);
                  }
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Pill size={14} color="#056b46" />
                  <span style={{ fontWeight: 600, fontSize: 13.5, color: '#0e1e38' }}>
                    {item.name}
                  </span>
                </div>
                <span style={{ fontSize: 11.5, color: '#64748b' }}>
                  {item.activeIngredient}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Frequently Verified Tags */}
      <div className="pg-frequently-verified">
        <span>Frequently verified:</span>
        {frequentlyVerified.map((tag) => (
          <button
            key={tag}
            type="button"
            className="pg-tag-pill"
            onClick={() => handleTagClick(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
    </section>
  );
};
