import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { defaultProducts } from '../services/products';
import {
  PRODUCTS_KEY,
  ENQUIRIES_KEY,
  readProducts,
  writeProducts,
  readEnquiries,
  saveEnquiryToStorage,
  clearEnquiriesStorage,
  normalizeProduct
} from '../services/storage';
import {
  isSupabaseConfigured,
  fetchProductsFromSupabase,
  upsertProductInSupabase,
  deleteProductInSupabase,
  restoreProductsInSupabase,
  insertEnquiryInSupabase,
  fetchEnquiriesFromSupabase,
  clearEnquiriesInSupabase
} from '../services/supabaseData';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => readProducts());
  const [enquiries, setEnquiries] = useState(() => readEnquiries());
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [sampleModalState, setSampleModalState] = useState({
    open: false,
    productName: '',
    details: ''
  });

  const supabaseEnabled = isSupabaseConfigured();

  useEffect(() => {
    let cancelled = false;
    if (supabaseEnabled) {
      fetchProductsFromSupabase()
        .then((remote) => {
          if (!cancelled && Array.isArray(remote)) {
            setProducts(remote);
          }
        })
        .catch(() => {
          // Keep local fallback if Supabase table is not created yet
        });
    }
    return () => {
      cancelled = true;
    };
  }, [supabaseEnabled]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === PRODUCTS_KEY) setProducts(readProducts());
      if (e.key === ENQUIRIES_KEY) setEnquiries(readEnquiries());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const refreshEnquiries = useCallback(async () => {
    if (supabaseEnabled) {
      try {
        const remote = await fetchEnquiriesFromSupabase();
        if (Array.isArray(remote)) {
          setEnquiries(remote);
          return remote;
        }
      } catch {
        // Not authenticated as admin or table not ready; fall back to local
      }
    }
    const local = readEnquiries();
    setEnquiries(local);
    return local;
  }, [supabaseEnabled]);

  const updateProducts = useCallback((nextList) => {
    const normalized = nextList.map(normalizeProduct);
    writeProducts(normalized);
    setProducts(normalized);
  }, []);

  const saveProduct = useCallback(
    async (item) => {
      const normalized = normalizeProduct(item);
      if (supabaseEnabled) {
        const saved = await upsertProductInSupabase(normalized);
        const target = saved || normalized;
        setProducts((prev) => {
          const exists = prev.some((p) => p.id === target.id);
          return exists ? prev.map((p) => (p.id === target.id ? target : p)) : [target, ...prev];
        });
        return target;
      }
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === normalized.id);
        const next = exists
          ? prev.map((p) => (p.id === normalized.id ? normalized : p))
          : [normalized, ...prev];
        writeProducts(next);
        return next;
      });
      return normalized;
    },
    [supabaseEnabled]
  );

  const deleteProduct = useCallback(
    async (id) => {
      if (supabaseEnabled) {
        await deleteProductInSupabase(id);
        setProducts((prev) => prev.filter((p) => p.id !== id));
        return;
      }
      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== id);
        writeProducts(next);
        return next;
      });
    },
    [supabaseEnabled]
  );

  const restoreDefaultProducts = useCallback(async () => {
    const restored = defaultProducts.map(normalizeProduct);
    if (supabaseEnabled) {
      await restoreProductsInSupabase(restored);
      const remote = await fetchProductsFromSupabase();
      setProducts(remote || restored);
      return remote || restored;
    }
    writeProducts(restored);
    setProducts(restored);
    return restored;
  }, [supabaseEnabled]);

  const addEnquiry = useCallback(
    (entry) => {
      const next = saveEnquiryToStorage(entry);
      setEnquiries(next);
      if (supabaseEnabled) {
        insertEnquiryInSupabase(entry).catch(() => {
          // Local copy already saved
        });
      }
    },
    [supabaseEnabled]
  );

  const clearEnquiries = useCallback(async () => {
    clearEnquiriesStorage();
    if (supabaseEnabled) {
      await clearEnquiriesInSupabase();
    }
    setEnquiries([]);
  }, [supabaseEnabled]);

  const openProductModal = useCallback((id) => {
    setSelectedProductId(id);
  }, []);

  const closeProductModal = useCallback(() => {
    setSelectedProductId(null);
  }, []);

  const openSampleModal = useCallback((productName = '', details = '') => {
    setSelectedProductId(null);
    setSampleModalState({ open: true, productName, details });
  }, []);

  const closeSampleModal = useCallback(() => {
    setSampleModalState((prev) => ({ ...prev, open: false }));
  }, []);

  return (
    <StoreContext.Provider
      value={{
        supabaseEnabled,
        products,
        enquiries,
        updateProducts,
        saveProduct,
        deleteProduct,
        restoreDefaultProducts,
        refreshEnquiries,
        addEnquiry,
        clearEnquiries,
        selectedProductId,
        openProductModal,
        closeProductModal,
        sampleModalState,
        openSampleModal,
        closeSampleModal
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
