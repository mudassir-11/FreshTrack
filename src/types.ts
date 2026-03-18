import { Timestamp } from 'firebase/firestore';

export type Category = 'Vegetable' | 'Fruit' | 'Grocery' | 'Other';

export interface Item {
  id?: string;
  name: string;
  category: Category;
  uid: string;
  createdAt: Timestamp;
}

export interface Purchase {
  id?: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unit: string;
  pricePaid: number;
  date: string; // ISO Date YYYY-MM-DD
  uid: string;
  createdAt: Timestamp;
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string;
  }
}
