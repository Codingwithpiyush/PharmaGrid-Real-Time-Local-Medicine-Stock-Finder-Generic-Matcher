export interface CartItem {
  id: string | number;
  name: string;
  brandTag: string;
  details: string;
  batch: string;
  price: number;
  quantity: number;
  pharmacyName?: string;
  pharmacyAddress?: string;
  distanceText?: string;
}

function getUserStorageSuffix(): string {
  try {
    const raw = localStorage.getItem('pharmagrid_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.id) return String(parsed.id);
      if (parsed?.email) return String(parsed.email).toLowerCase();
      if (parsed?.mobileNumber) return String(parsed.mobileNumber);
    }
  } catch {
    // Fallback to guest
  }
  return 'guest';
}

function getCartStorageKey(): string {
  return `pg_cart_items_${getUserStorageSuffix()}`;
}

export function getSavedAddressesStorageKey(userIdOrEmail?: string | number | null): string {
  const suffix = userIdOrEmail ? String(userIdOrEmail).toLowerCase() : getUserStorageSuffix();
  return `pg_saved_addresses_${suffix}`;
}

export function getCartItems(): CartItem[] {
  try {
    const raw = localStorage.getItem(getCartStorageKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getCartCount(): number {
  return getCartItems().reduce((sum, item) => sum + (item.quantity || 1), 0);
}

function saveAndBroadcastCart(items: CartItem[]): void {
  localStorage.setItem(getCartStorageKey(), JSON.stringify(items));
  const totalCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  window.dispatchEvent(
    new CustomEvent('pg_cart_updated', {
      detail: { items, count: totalCount },
    })
  );
}

export function addToCart(
  item: Omit<CartItem, 'quantity'> & { quantity?: number }
): CartItem[] {
  const items = getCartItems();
  const qtyToAdd = item.quantity ?? 1;
  const existingIndex = items.findIndex(
    (x) =>
      String(x.id) === String(item.id) ||
      (x.name.toLowerCase() === item.name.toLowerCase() &&
        (x.pharmacyName || '') === (item.pharmacyName || ''))
  );

  if (existingIndex >= 0) {
    items[existingIndex] = {
      ...items[existingIndex],
      quantity: items[existingIndex].quantity + qtyToAdd,
      price: item.price || items[existingIndex].price,
      pharmacyName: item.pharmacyName || items[existingIndex].pharmacyName,
    };
  } else {
    items.push({
      ...item,
      quantity: qtyToAdd,
    });
  }

  saveAndBroadcastCart(items);
  return items;
}

export function updateCartItemQty(id: string | number, delta: number): CartItem[] {
  const items = getCartItems().map((item) =>
    String(item.id) === String(id)
      ? { ...item, quantity: Math.max(1, item.quantity + delta) }
      : item
  );
  saveAndBroadcastCart(items);
  return items;
}

export function removeFromCart(id: string | number): CartItem[] {
  const items = getCartItems().filter((item) => String(item.id) !== String(id));
  saveAndBroadcastCart(items);
  return items;
}

export function clearCart(): void {
  saveAndBroadcastCart([]);
}
