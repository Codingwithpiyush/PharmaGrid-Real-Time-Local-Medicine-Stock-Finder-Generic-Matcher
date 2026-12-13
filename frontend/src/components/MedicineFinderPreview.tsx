import React, { useState } from 'react';
import { Search, MapPin, Pill, ArrowRight } from 'lucide-react';
import { apiClient } from '../services/api';

interface MedicineItem {
  id: number;
  name: string;
  brandName?: string;
  activeIngredient: string;
  strength?: string;
  dosageForm?: string;
}

export const MedicineFinderPreview: React.FC<{ onBackToAuth: () => void }> = ({ onBackToAuth }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MedicineItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    setHasSearched(true);

    try {
      const data = await apiClient<MedicineItem[]>(`/api/medicines/search`, {
        params: { name: query.trim() },
      });
      setResults(data || []);
    } catch (err: any) {
      setSearchError(err.message || 'Failed to search medicines');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <form onSubmit={handleSearch} style={{ marginBottom: 16 }}>
        <label className="form-label">Search Medicine or Salt Name</label>
        <div className="phone-input-row" style={{ padding: '0 12px' }}>
          <Search size={18} color="#64748b" style={{ marginRight: 10 }} />
          <input
            type="text"
            className="phone-field"
            placeholder="e.g. Paracetamol, Amoxicillin, Metformin..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <button
          type="submit"
          className="btn-primary-cta"
          style={{ marginTop: 12 }}
          disabled={isSearching || !query.trim()}
        >
          {isSearching ? <div className="spinner" /> : <>Search Medicines <ArrowRight size={16} /></>}
        </button>
      </form>

      {searchError && (
        <div className="alert-box alert-error" style={{ fontSize: 12 }}>
          {searchError}
        </div>
      )}

      {hasSearched && results.length === 0 && !isSearching && (
        <div style={{ textAlign: 'center', padding: '16px 8px', color: '#64748b', fontSize: 13 }}>
          <Pill size={28} color="#94a3b8" style={{ margin: '0 auto 8px' }} />
          <p>No medicines found for "{query}".</p>
          <p style={{ fontSize: 11.5, marginTop: 4 }}>Try searching by generic salt (e.g. Paracetamol).</p>
        </div>
      )}

      {results.length > 0 && (
        <div style={{ maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {results.map((med) => (
            <div
              key={med.id}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '10px 12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#f8fafc',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0e1e38' }}>{med.name}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  {med.activeIngredient} {med.strength ? `• ${med.strength}` : ''}
                </div>
              </div>
              <button
                onClick={onBackToAuth}
                style={{
                  background: '#056b46',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 6,
                  padding: '6px 10px',
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <MapPin size={12} /> Find Nearby
              </button>
            </div>
          ))}
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <button
          type="button"
          onClick={onBackToAuth}
          className="btn-link-toggle"
          style={{ fontSize: 12 }}
        >
          ← Return to Login / Sign Up
        </button>
      </div>
    </div>
  );
};
