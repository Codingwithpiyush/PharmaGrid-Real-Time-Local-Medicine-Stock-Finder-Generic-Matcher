import React from 'react';
import { Pill, Thermometer, Droplet, Zap, HeartPulse, Sparkles, ArrowRight } from 'lucide-react';

interface PopularCategoriesProps {
  onSelectCategory: (categoryName: string) => void;
}

export const PopularCategories: React.FC<PopularCategoriesProps> = ({ onSelectCategory }) => {
  const categories = [
    {
      id: 'pain_relief',
      name: 'Pain Relief',
      count: '84 products',
      icon: Pill,
      bg: '#f5f3ff',
      color: '#7c3aed',
    },
    {
      id: 'cold_flu',
      name: 'Cold & Flu',
      count: '62 products',
      icon: Thermometer,
      bg: '#eff6ff',
      color: '#2563eb',
    },
    {
      id: 'diabetes',
      name: 'Diabetes',
      count: '110 products',
      icon: Droplet,
      bg: '#fffbeb',
      color: '#d97706',
    },
    {
      id: 'vitamins',
      name: 'Vitamins',
      count: '95 products',
      icon: Zap,
      bg: '#ecfeff',
      color: '#0891b2',
    },
    {
      id: 'heart_care',
      name: 'Heart Care',
      count: '48 products',
      icon: HeartPulse,
      bg: '#fff1f2',
      color: '#e11d48',
    },
    {
      id: 'skin_care',
      name: 'Skin Care',
      count: '73 products',
      icon: Sparkles,
      bg: '#f0fdf4',
      color: '#16a34a',
    },
  ];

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
          onClick={() => onSelectCategory('all')}
        >
          View all categories <ArrowRight size={14} />
        </button>
      </div>

      <div className="pg-categories-grid">
        {categories.map((cat) => {
          const IconComp = cat.icon;
          return (
            <div
              key={cat.id}
              className="pg-category-card"
              onClick={() => onSelectCategory(cat.name)}
            >
              <div
                className="pg-category-icon-wrap"
                style={{ backgroundColor: cat.bg, color: cat.color }}
              >
                <IconComp size={20} strokeWidth={2.2} />
              </div>
              <div className="pg-category-name">{cat.name}</div>
              <div className="pg-category-count">{cat.count}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
