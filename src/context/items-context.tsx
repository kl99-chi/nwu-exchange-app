'use client';

import type { Item } from '@/lib/types';
import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from './auth-context';

type NewItemInput = Omit<Item, 'id' | 'sellerId' | 'sellerName' | 'sellerContact' | 'datePosted' | 'status'>;

interface ItemsContextType {
  items: Item[];
  loading: boolean;
  addItem: (item: NewItemInput) => Promise<void>;
  updateItem: (itemId: string, itemUpdate: NewItemInput) => Promise<void>;
  deleteItem: (itemId: string) => Promise<void>;
  setItemStatus: (itemId: string, status: Item['status']) => Promise<void>;
  getItemsBySeller: (sellerId: string) => Item[];
  getItemById: (itemId: string) => Item | undefined;
}

const ItemsContext = createContext<ItemsContextType | undefined>(undefined);

const ITEMS_COLLECTION = 'items';

export const ItemsProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Real-time subscription: any add/edit/delete (by any user, any tab)
  // is reflected immediately, everywhere.
  useEffect(() => {
    const itemsQuery = query(collection(db, ITEMS_COLLECTION), orderBy('datePosted', 'desc'));

    const unsubscribe = onSnapshot(
      itemsQuery,
      (snapshot) => {
        const nextItems = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as Item[];
        setItems(nextItems);
        setLoading(false);
      },
      (error) => {
        console.error('Failed to subscribe to items', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addItem = async (itemData: NewItemInput) => {
    if (!user) throw new Error('You must be logged in to list an item.');

    const newItem: Omit<Item, 'id'> = {
      ...itemData,
      sellerId: user.id,
      sellerName: `${user.name} ${user.surname}`,
      sellerContact: user.contactInfo,
      datePosted: new Date().toISOString(),
      status: 'available',
    };
    await addDoc(collection(db, ITEMS_COLLECTION), newItem);
  };

  const updateItem = async (itemId: string, itemUpdate: NewItemInput) => {
    if (!user) throw new Error('You must be logged in to edit an item.');
    await updateDoc(doc(db, ITEMS_COLLECTION, itemId), { ...itemUpdate });
  };

  const deleteItem = async (itemId: string) => {
    if (!user) throw new Error('You must be logged in to delete an item.');
    await deleteDoc(doc(db, ITEMS_COLLECTION, itemId));
  };

  const setItemStatus = async (itemId: string, status: Item['status']) => {
    if (!user) throw new Error('You must be logged in to update an item.');
    await updateDoc(doc(db, ITEMS_COLLECTION, itemId), { status });
  };

  const getItemsBySeller = (sellerId: string) => {
    return items.filter((item) => item.sellerId === sellerId);
  };

  const getItemById = (itemId: string) => {
    return items.find((item) => item.id === itemId);
  };

  return (
    <ItemsContext.Provider
      value={{ items, loading, addItem, updateItem, deleteItem, setItemStatus, getItemsBySeller, getItemById }}
    >
      {children}
    </ItemsContext.Provider>
  );
};

export const useItems = () => {
  const context = useContext(ItemsContext);
  if (context === undefined) {
    throw new Error('useItems must be used within an ItemsProvider');
  }
  return context;
};
