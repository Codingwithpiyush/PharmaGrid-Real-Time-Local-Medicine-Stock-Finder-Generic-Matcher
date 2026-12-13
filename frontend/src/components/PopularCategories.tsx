import React, { useState, useEffect } from 'react';
import {
  Pill,
  Thermometer,
  Droplet,
  Zap,
  HeartPulse,
  Sparkles,
  ArrowRight,
  Activity,
  Wind,
  Eye,
  Search,
  X,
  CheckCircle2,
} from 'lucide-react';
import { medicineService } from '../services/medicineService';

interface CategoryItem {
  id: string;
  name: string;
  count: string;
  icon: React.ElementType;
  bg: string;
  color: string;
  examples: string;
  segment: string;
}

interface PopularCategoriesProps {
  onSelectCategory: (categoryName: string) => void;
  selectedCategory?: string | null;
}

export const ALL_THERAPEUTIC_CATEGORIES: CategoryItem[] = [
  {
    id: 'pain_relief',
    name: 'Pain Relief',
    count: '12 products',
    icon: Pill,
    bg: '#f5f3ff',
    color: '#7c3aed',
    examples: 'Dolo 650, Paracetamol, Crocin, Calpol, Combiflam, Volini Gel',
    segment: 'Acute Care',
  },
  {
    id: 'cold_flu',
    name: 'Cold & Flu',
    count: '12 products',
    icon: Thermometer,
    bg: '#eff6ff',
    color: '#2563eb',
    examples: 'Cetirizine, Sinarest, Cheston Cold, Allegra, Benadryl, Otrivin',
    segment: 'OTC & Daily',
  },
  {
    id: 'diabetes',
    name: 'Diabetes',
    count: '12 products',
    icon: Droplet,
    bg: '#fffbeb',
    color: '#d97706',
    examples: 'Metformin SR, Glycomet-GP, Janumet, Galvus Met, Jardiance',
    segment: 'Chronic Care',
  },
  {
    id: 'vitamins',
    name: 'Vitamins',
    count: '12 products',
    icon: Zap,
    bg: '#ecfeff',
    color: '#0891b2',
    examples: 'Zincovit, Shelcal 500, Neurobion Forte, Supradyn, Revital H',
    segment: 'OTC & Daily',
  },
  {
    id: 'heart_care',
    name: 'Heart Care',
    count: '12 products',
    icon: HeartPulse,
    bg: '#fff1f2',
    color: '#e11d48',
    examples: 'Telma 40, Atorva 10, Ecosprin 75, Stamlo 5, Concor 5, Rosuvas',
    segment: 'Chronic Care',
  },
  {
    id: 'skin_care',
    name: 'Skin Care',
    count: '12 products',
    icon: Sparkles,
    bg: '#f0fdf4',
    color: '#16a34a',
    examples: 'Cetaphil Cleanser, Derma Shield SPF 40, Candid-B, Soframycin, CeraVe',
    segment: 'Dermatology',
  },
  {
    id: 'antibiotics',
    name: 'Antibiotics',
    count: '12 products',
    icon: Activity,
    bg: '#ecfdf5',
    color: '#059669',
    examples: 'Augmentin 625 Duo, Azithral 500, Moxikind-CV, Taxim-O, Ciplox',
    segment: 'Acute Care',
  },
  {
    id: 'gastro',
    name: 'Gastrointestinal',
    count: '12 products',
    icon: Pill,
    bg: '#fff7ed',
    color: '#ea580c',
    examples: 'Pantoprazole 40, Pan-D, Omez 20, Digene Gel, Gelusil, Razo-D',
    segment: 'OTC & Daily',
  },
  {
    id: 'respiratory',
    name: 'Respiratory',
    count: '12 products',
    icon: Wind,
    bg: '#f0f9ff',
    color: '#0284c7',
    examples: 'Montair LC, Asthalin Inhaler, Budecort, Ascoril LS, Foracort',
    segment: 'Chronic Care',
  },
  {
    id: 'eye_care',
    name: 'Eye Care',
    count: '12 products',
    icon: Eye,
    bg: '#eef2ff',
    color: '#4f46e5',
    examples: 'Refresh Tears, Moxiflox Drops, Systane Ultra, Pataday, Vigamox',
    segment: 'Specialty',
  },
];

export const PopularCategories: React.FC<PopularCategoriesProps> = ({
  onSelectCategory,
  selectedCategory = null,
}) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalSearch, setModalSearch] = useState<string>('');
  const [activeSegmentFilter, setActiveSegmentFilter] = useState<string>('All');
  const [liveCounts, setLiveCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    medicineService
      .getCategoryCounts()
      .then((counts) => {
        if (counts && typeof counts === 'object') {
          setLiveCounts(counts);
        }
      })
      .catch(() => {
        // Keep baseline counts when backend is offline
      });
  }, []);

  const formatCount = (cat: CategoryItem) => {
    const live = liveCounts[cat.name];
    return typeof live === 'number' ? `${live} products` : cat.count;
  };

  // Filter categories inside modal
  const filteredModalCategories = ALL_THERAPEUTIC_CATEGORIES.filter((cat) => {
    const matchesSearch =
      cat.name.toLowerCase().includes(modalSearch.toLowerCase()) ||
      cat.examples.toLowerCase().includes(modalSearch.toLowerCase());
    const matchesSegment =
      activeSegmentFilter === 'All' || cat.segment === activeSegmentFilter;
    return matchesSearch && matchesSegment;
  });

  const handleCategoryClick = (catName: string) => {
    onSelectCategory(catName);
    setShowModal(false);
  };

  return (
    <section className="pg-section-block">
      <div className="pg-section-header">
        <div>
          <div className="pg-section-overline">THERAPEUTIC SEGMENTS</div>
          <h2 className="pg-section-title">Popular Categories</h2>
        </div>
        <button
          type="button"
          className="pg-section-action-link"
          id="btnViewAllCategories"
          onClick={() => setShowModal(true)}
          style={{ cursor: 'pointer' }}
        >
          View all categories <ArrowRight size={14} />
        </button>
      </div>

      {/* Main Home Grid (First 6 Categories by default) */}
      <div className="pg-categories-grid">
        {ALL_THERAPEUTIC_CATEGORIES.slice(0, 6).map((cat) => {
          const IconComp = cat.icon;
          const isSelected = selectedCategory === cat.name;

          return (
            <div
              key={cat.id}
              className={`pg-category-card ${isSelected ? 'selected' : ''}`}
              onClick={() => handleCategoryClick(cat.name)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleCategoryClick(cat.name);
                }
              }}
            >
              <div
                className="pg-category-icon-wrap"
                style={{ backgroundColor: cat.bg, color: cat.color }}
              >
                <IconComp size={20} strokeWidth={2.2} />
              </div>
              <div className="pg-category-name">{cat.name}</div>
              <div className="pg-category-count">{formatCount(cat)}</div>
              {isSelected && (
                <div style={{ fontSize: 10, color: '#16a34a', fontWeight: 800, marginTop: 4 }}>
                  ● Active Filter
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* All Categories Modal Dialog */}
      {showModal && (
        <div className="pg-cat-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="pg-cat-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pg-cat-modal-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, fontWeight: 800, color: '#0e1e38' }}>
                  <Pill size={20} color="#056b46" />
                  All Therapeutic Categories
                </div>
                <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                  Over 1,200 formulations synchronized across Indiranagar partner pharmacies
                </div>
              </div>
              <button
                type="button"
                className="pg-rx-icon-btn"
                onClick={() => setShowModal(false)}
                title="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="pg-cat-modal-body">
              {/* Search Bar */}
              <div className="pg-cat-search-box">
                <Search size={18} color="#64748b" />
                <input
                  type="text"
                  className="pg-cat-search-input"
                  placeholder="Search therapeutic category, salt, or medication name..."
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  autoFocus
                />
                {modalSearch && (
                  <button
                    type="button"
                    style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                    onClick={() => setModalSearch('')}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Segment Filter Chips */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
                {['All', 'Chronic Care', 'Acute Care', 'OTC & Daily', 'Dermatology'].map((seg) => (
                  <button
                    key={seg}
                    type="button"
                    onClick={() => setActiveSegmentFilter(seg)}
                    style={{
                      background: activeSegmentFilter === seg ? '#056b46' : '#f1f5f9',
                      color: activeSegmentFilter === seg ? '#ffffff' : '#475569',
                      border: 'none',
                      borderRadius: 20,
                      padding: '5px 14px',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {seg}
                  </button>
                ))}
              </div>

              {/* Grid of All Categories */}
              <div className="pg-cat-modal-grid">
                {filteredModalCategories.map((cat) => {
                  const IconComp = cat.icon;
                  const isSelected = selectedCategory === cat.name;

                  return (
                    <div
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat.name)}
                      style={{
                        background: isSelected ? '#f0fdf4' : '#ffffff',
                        border: isSelected ? '2px solid #056b46' : '1px solid #e2e8f0',
                        borderRadius: 14,
                        padding: '16px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 14,
                        transition: 'all 0.15s ease',
                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.03)',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.borderColor = '#94a3b8';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.borderColor = '#e2e8f0';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }
                      }}
                    >
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 12,
                          backgroundColor: cat.bg,
                          color: cat.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <IconComp size={22} strokeWidth={2.2} />
                      </div>

                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 15, fontWeight: 750, color: '#0e1e38' }}>
                            {cat.name}
                          </span>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: '#056b46',
                              background: '#ecfdf5',
                              padding: '2px 8px',
                              borderRadius: 6,
                            }}
                          >
                            {formatCount(cat)}
                          </span>
                        </div>

                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 4, lineHeight: 1.4 }}>
                          {cat.examples}
                        </div>

                        <div
                          style={{
                            fontSize: 11.5,
                            fontWeight: 700,
                            color: isSelected ? '#15803d' : '#056b46',
                            marginTop: 8,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle2 size={13} /> Active Filter Selected
                            </>
                          ) : (
                            <>
                              Browse Formulations <ArrowRight size={12} />
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredModalCategories.length === 0 && (
                <div style={{ textAlign: 'center', padding: '36px 0', color: '#64748b' }}>
                  <Pill size={32} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#0e1e38' }}>
                    No categories found matching "{modalSearch}"
                  </div>
                  <div style={{ fontSize: 13, marginTop: 4 }}>
                    Try searching for common terms like Antibiotics, Diabetes, Pain, or Cardiology.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default PopularCategories;
