
"use client";

import * as React from "react";
import { useSyncExternalStore } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Patient, Invoice, Prescription, FollowUp, Service } from "@/lib/types";
import {
  LOCAL_STORAGE_KEY_PATIENTS,
  LOCAL_STORAGE_KEY_INVOICES,
  LOCAL_STORAGE_KEY_PRESCRIPTIONS,
  LOCAL_STORAGE_KEY_FOLLOWUPS,
  LOCAL_STORAGE_KEY_SERVICES,
} from "@/lib/types";

// --- Generic Store Implementation ---

type Setter<T> = (data: T) => void;
type Store<T> = {
  get: () => T;
  set: (data: T) => void;
  subscribe: (callback: () => void) => () => void;
};

function createStore<T>(storageKey: string, initialValue: T): Store<T> {
  let store: T = initialValue;
  const subscribers = new Set<() => void>();

  // Load initial data from localStorage if available
  if (typeof window !== "undefined") {
    try {
      const storedItem = localStorage.getItem(storageKey);
      if (storedItem) {
        store = JSON.parse(storedItem);
      }
    } catch (e) {
      console.error(`Failed to parse ${storageKey} from localStorage`, e);
    }
  }

  return {
    get: () => store,
    set: (data: T) => {
      store = data;
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(storageKey, JSON.stringify(data));
          window.dispatchEvent(new StorageEvent('storage', { key: storageKey }));
        } catch (e) {
          console.error(`Failed to save to ${storageKey} in localStorage`, e);
        }
      }
      subscribers.forEach(callback => callback());
    },
    subscribe: (callback: () => void) => {
      subscribers.add(callback);
      
      const onStorageChange = (e: StorageEvent) => {
        if (e.key === storageKey) {
          callback();
        }
      };
      
      if(typeof window !== "undefined") {
        window.addEventListener('storage', onStorageChange);
      }
      
      return () => {
        subscribers.delete(callback);
        if(typeof window !== "undefined") {
          window.removeEventListener('storage', onStorageChange);
        }
      };
    },
  };
}

// --- Specific Data Stores ---

const invoiceStore = createStore<Invoice[]>(LOCAL_STORAGE_KEY_INVOICES, []);
const prescriptionStore = createStore<Prescription[]>(LOCAL_STORAGE_KEY_PRESCRIPTIONS, []);
const followUpStore = createStore<FollowUp[]>(LOCAL_STORAGE_KEY_FOLLOWUPS, []);
const patientStore = createStore<Patient[]>(LOCAL_STORAGE_KEY_PATIENTS, []);
const serviceStore = createStore<Service[]>(LOCAL_STORAGE_KEY_SERVICES, []);

// --- Data-Parsing Helper ---
function parseDataWithDates<T>(key: string, dateFields: string[]): T[] {
    if (typeof window === "undefined") return [];
    try {
        const storedData = localStorage.getItem(key);
        if (!storedData) return [];

        return JSON.parse(storedData).map((item: any) => {
            const newItem = { ...item };
            dateFields.forEach(field => {
                if (item[field]) {
                    const date = new Date(item[field]);
                    if (!isNaN(date.getTime())) {
                        newItem[field] = date;
                    } else {
                        newItem[field] = undefined;
                    }
                }
            });
            // Specific parsing for nested items
            if (key === LOCAL_STORAGE_KEY_INVOICES && Array.isArray(item.items)) {
                newItem.items = item.items.map((subItem: any) => ({
                    ...subItem,
                    quantity: Number(subItem.quantity),
                    unitPrice: Number(subItem.unitPrice),
                }));
            }
            if (key === LOCAL_STORAGE_KEY_SERVICES) {
                newItem.price = Number(newItem.price);
            }
            return newItem;
        });
    } catch (e) {
        console.error(`Error parsing ${key} from localStorage`, e);
        return [];
    }
}


// --- React Hooks for Components ---

// Stable reference for the server-side snapshot to prevent infinite loops.
const EMPTY_ARRAY: any[] = [];

export function useSharedData<T>(store: Store<T[]>, storageKey: string, dateFields: string[]): [T[], Setter<T[]>] {
    const { toast } = useToast();
    
    // useSyncExternalStore ensures component re-renders when the store changes
    const data = useSyncExternalStore(
        store.subscribe,
        () => store.get(),
        () => EMPTY_ARRAY // Use stable server-side snapshot
    );

    // This effect runs only on the client to parse dates correctly after initial hydration
    const [clientData, setClientData] = React.useState<T[]>([]);
    React.useEffect(() => {
        try {
            setClientData(parseDataWithDates(storageKey, dateFields));
        } catch (error) {
            console.error(`Failed to parse ${storageKey} from localStorage`, error);
            toast({
              title: "Data Load Error",
              description: `Could not load data for ${storageKey}. It might be corrupted.`,
              variant: "destructive",
            });
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, storageKey, toast]); // Dependency on `data` ensures re-parsing when external changes happen

    return [clientData, store.set];
}


// Specific hooks to be used in components
export const useSharedInvoices = () => useSharedData<Invoice>(invoiceStore, LOCAL_STORAGE_KEY_INVOICES, ['invoiceDate', 'dueDate']);
export const useSharedPrescriptions = () => useSharedData<Prescription>(prescriptionStore, LOCAL_STORAGE_KEY_PRESCRIPTIONS, ['prescriptionDate']);
export const useSharedFollowUps = () => useSharedData<FollowUp>(followUpStore, LOCAL_STORAGE_KEY_FOLLOWUPS, ['appointmentDate']);
export const useSharedPatients = () => useSharedData<Patient>(patientStore, LOCAL_STORAGE_KEY_PATIENTS, ['dateOfBirth', 'appointmentDateTime']);
export const useSharedServices = () => useSharedData<Service>(serviceStore, LOCAL_STORAGE_KEY_SERVICES, []);
