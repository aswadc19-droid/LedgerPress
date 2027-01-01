import React, { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import type {
  BusinessDetails,
  ClientDetails,
  Invoice,
  InvoiceTotals,
  LineItem,
  ValidationErrors,
} from '../types/invoice';
import {
  createBlankInvoice,
  createDefaultInvoice,
  createId,
  generateInvoiceNumber,
} from '../data/defaultInvoice';
import { calculateInvoiceTotals, validateInvoice } from '../utils/currency';
import {
  THEME_STORAGE_KEY,
  decodeInvoiceFromHash,
  loadCurrentInvoice,
  loadInvoiceHistory,
  saveCurrentInvoice,
  saveInvoiceHistory,
} from '../utils/storage';

type Action =
  | { type: 'UPDATE_BUSINESS'; payload: Partial<BusinessDetails> }
  | { type: 'UPDATE_CLIENT'; payload: Partial<ClientDetails> }
  | { type: 'UPDATE_META'; payload: Partial<Omit<Invoice, 'business' | 'client' | 'items'>> }
  | { type: 'ADD_LINE_ITEM' }
  | { type: 'UPDATE_LINE_ITEM'; payload: { id: string; patch: Partial<LineItem> } }
  | { type: 'REMOVE_LINE_ITEM'; payload: string }
  | { type: 'LOAD_INVOICE'; payload: Invoice }
  | { type: 'RESET_INVOICE'; payload: 'blank' | 'sample' };

function reducer(state: Invoice, action: Action): Invoice {
  const stamp = new Date().toISOString();
  switch (action.type) {
    case 'UPDATE_BUSINESS':
      return { ...state, business: { ...state.business, ...action.payload }, updatedAt: stamp };
    case 'UPDATE_CLIENT':
      return { ...state, client: { ...state.client, ...action.payload }, updatedAt: stamp };
    case 'UPDATE_META':
      return { ...state, ...action.payload, updatedAt: stamp };
    case 'ADD_LINE_ITEM':
      return {
        ...state,
        items: [
          ...state.items,
          { id: createId(), description: '', quantity: 1, price: 0, taxRate: 0 },
        ],
        updatedAt: stamp,
      };
    case 'UPDATE_LINE_ITEM':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id ? { ...item, ...action.payload.patch } : item
        ),
        updatedAt: stamp,
      };
    case 'REMOVE_LINE_ITEM':
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
        updatedAt: stamp,
      };
    case 'LOAD_INVOICE':
      return { ...action.payload, updatedAt: stamp };
    case 'RESET_INVOICE':
      return action.payload === 'sample' ? createDefaultInvoice() : createBlankInvoice();
    default:
      return state;
  }
}

interface InvoiceContextValue {
  invoice: Invoice;
  totals: InvoiceTotals;
  validation: { valid: boolean; errors: ValidationErrors; messages: string[] };
  showValidation: boolean;
  setShowValidation: (show: boolean) => void;
  history: Invoice[];
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  dispatch: React.Dispatch<Action>;
  saveToHistory: () => void;
  duplicateFromHistory: (item: Invoice) => void;
  deleteFromHistory: (id: string) => void;
  notify: (message: string, tone?: 'info' | 'error') => void;
  toast: { message: string; tone: 'info' | 'error' } | null;
}

const InvoiceContext = createContext<InvoiceContextValue | null>(null);

function getInitialInvoice(): Invoice {
  if (typeof window !== 'undefined') {
    const fromHash = decodeInvoiceFromHash(window.location.hash);
    if (fromHash) return fromHash;
    const saved = loadCurrentInvoice();
    if (saved) return saved;
  }
  return createDefaultInvoice();
}

export function InvoiceProvider({ children }: { children: React.ReactNode }) {
  const [invoice, dispatch] = useReducer(reducer, undefined, getInitialInvoice);
  const [history, setHistory] = useState<Invoice[]>(() =>
    typeof window !== 'undefined' ? loadInvoiceHistory() : []
  );
  const [showValidation, setShowValidation] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'info' | 'error' } | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' ? 'light' : 'dark';
  });

  // Sync Tailwind v4 class-based dark mode on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Debounced persistence to localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveCurrentInvoice(invoice);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [invoice]);

  const totals = useMemo(() => calculateInvoiceTotals(invoice), [invoice]);
  const validation = useMemo(() => validateInvoice(invoice), [invoice]);

  const notify = (message: string, tone: 'info' | 'error' = 'info') => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 2800);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const saveToHistory = () => {
    const snapshot: Invoice = {
      ...invoice,
      id: invoice.id || createId(),
      updatedAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const next = [snapshot, ...prev.filter((item) => item.id !== snapshot.id)];
      saveInvoiceHistory(next);
      return next;
    });
    notify(`Saved ${snapshot.invoiceNumber || 'draft'} to local history.`);
  };

  const duplicateFromHistory = (item: Invoice) => {
    const copy: Invoice = {
      ...item,
      id: createId(),
      invoiceNumber: generateInvoiceNumber(),
      updatedAt: new Date().toISOString(),
    };
    dispatch({ type: 'LOAD_INVOICE', payload: copy });
    setHistory((prev) => {
      const next = [copy, ...prev];
      saveInvoiceHistory(next);
      return next;
    });
    notify(`Duplicated as ${copy.invoiceNumber}.`);
  };

  const deleteFromHistory = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveInvoiceHistory(next);
      return next;
    });
    notify('Removed invoice from history.');
  };

  return (
    <InvoiceContext.Provider
      value={{
        invoice,
        totals,
        validation,
        showValidation,
        setShowValidation,
        history,
        theme,
        toggleTheme,
        dispatch,
        saveToHistory,
        duplicateFromHistory,
        deleteFromHistory,
        notify,
        toast,
      }}
    >
      {children}
    </InvoiceContext.Provider>
  );
}

export function useInvoice(): InvoiceContextValue {
  const ctx = useContext(InvoiceContext);
  if (!ctx) {
    throw new Error('useInvoice must be used within an InvoiceProvider');
  }
  return ctx;
}
