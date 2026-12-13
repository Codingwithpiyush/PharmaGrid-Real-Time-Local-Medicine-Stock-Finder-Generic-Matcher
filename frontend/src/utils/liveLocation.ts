export interface LiveLocationState {
  active: boolean;
  label: string;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  source: 'gps' | 'ip' | 'manual';
}

const STALE_FAKE_LABELS = new Set(['Live GPS: Indiranagar, BLR']);

export function getStoredLiveLocation(): LiveLocationState {
  const lat = parseFloat(localStorage.getItem('pg_live_lat') || '');
  const lng = parseFloat(localStorage.getItem('pg_live_lng') || '');
  const accRaw = parseFloat(localStorage.getItem('pg_live_acc') || '');
  const rawLabel = localStorage.getItem('pg_live_label') || '';
  const isGpsFlag = localStorage.getItem('pg_live_gps') === 'true';
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  if (!hasCoords || STALE_FAKE_LABELS.has(rawLabel)) {
    if (isGpsFlag || STALE_FAKE_LABELS.has(rawLabel)) {
      localStorage.removeItem('pg_live_gps');
      localStorage.removeItem('pg_live_lat');
      localStorage.removeItem('pg_live_lng');
      localStorage.removeItem('pg_live_acc');
      if (STALE_FAKE_LABELS.has(rawLabel)) {
        localStorage.removeItem('pg_live_label');
      }
    }
    return {
      active: false,
      label: rawLabel && !STALE_FAKE_LABELS.has(rawLabel) ? rawLabel : 'Detecting location...',
      lat: null,
      lng: null,
      accuracy: null,
      source: 'manual',
    };
  }

  return {
    active: isGpsFlag,
    label: rawLabel || `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`,
    lat,
    lng,
    accuracy: Number.isFinite(accRaw) ? accRaw : null,
    source: (localStorage.getItem('pg_live_source') as 'gps' | 'ip' | 'manual') || 'gps',
  };
}

export function saveAndBroadcastLocation(state: LiveLocationState): void {
  if (state.active && state.lat != null && state.lng != null) {
    localStorage.setItem('pg_live_gps', 'true');
    localStorage.setItem('pg_live_lat', state.lat.toString());
    localStorage.setItem('pg_live_lng', state.lng.toString());
    localStorage.setItem('pg_live_source', state.source);
    if (state.accuracy != null) {
      localStorage.setItem('pg_live_acc', Math.round(state.accuracy).toString());
    } else {
      localStorage.removeItem('pg_live_acc');
    }
  } else {
    localStorage.removeItem('pg_live_gps');
    localStorage.removeItem('pg_live_lat');
    localStorage.removeItem('pg_live_lng');
    localStorage.removeItem('pg_live_acc');
    localStorage.removeItem('pg_live_source');
  }

  localStorage.setItem('pg_live_label', state.label);

  window.dispatchEvent(
    new CustomEvent('pg_live_location_updated', {
      detail: state,
    })
  );
}

export interface DetailedGeoAddress {
  label: string;
  house: string;
  street: string;
  city: string;
  pincode: string;
  state: string;
}

export async function reverseGeocodeDetailed(lat: number, lng: number): Promise<DetailedGeoAddress> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`,
      { headers: { Accept: 'application/json' } }
    );
    if (response.ok) {
      const data = await response.json();
      const addr = data?.address || {};
      const area = addr.suburb || addr.neighbourhood || addr.quarter || addr.town || addr.village || '';
      const city = addr.city || addr.state_district || addr.county || addr.town || addr.state || '';
      const road = [addr.road, area].filter(Boolean).join(', ');
      const house = [addr.house_number, addr.building, addr.amenity].filter(Boolean).join(', ');
      const pincode = addr.postcode || '';
      const state = addr.state || '';
      const label = area && city && area !== city ? `${area}, ${city}` : city || area || `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
      return {
        label,
        house,
        street: road || data?.display_name?.split(',').slice(0, 3).join(', ') || `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`,
        city: city || state || 'Detected City',
        pincode,
        state,
      };
    }
  } catch {
    // Fallback below
  }
  return {
    label: `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`,
    house: '',
    street: `GPS: ${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`,
    city: '',
    pincode: '',
    state: '',
  };
}

export async function reverseGeocodeLabel(lat: number, lng: number): Promise<string> {
  const details = await reverseGeocodeDetailed(lat, lng);
  return details.label;
}

export async function detectIpLocationFallback(): Promise<LiveLocationState | null> {
  try {
    const resp = await fetch('https://ipwho.is/');
    if (resp.ok) {
      const data = await resp.json();
      if (data?.success && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        const label = [data.city, data.region].filter(Boolean).join(', ') || `${data.latitude.toFixed(4)}°, ${data.longitude.toFixed(4)}°`;
        return {
          active: true,
          label,
          lat: data.latitude,
          lng: data.longitude,
          accuracy: 2500,
          source: 'ip',
        };
      }
    }
  } catch {
    // Ignore IP fallback network failure
  }
  return null;
}

export function detectPreciseGps(): Promise<LiveLocationState> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const label = await reverseGeocodeLabel(latitude, longitude);
        resolve({
          active: true,
          label,
          lat: latitude,
          lng: longitude,
          accuracy: Math.round(accuracy),
          source: 'gps',
        });
      },
      (err) => {
        reject(err);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}
