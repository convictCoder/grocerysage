export interface Membership {
  _id: string;
  storeName: string;
  memberName: string;
  membershipNumber: string;
  expirationDate?: string;
  notes?: string;
  createdAt: string;
}

export interface ShoppingItem {
  _id: string;
  name: string;
  quantity: number;
  store?: string;
  checked: boolean;
}

export interface Deal {
  item: string;
  store: string;
  price: number;
  unit: string;
  savings: string;
}

export interface Meal {
  day: string;
  dinner: string;
  description: string;
}

export interface Recipe {
  name: string;
  time: number;
  servings: number;
  ingredients: string[];
  instructions: string[];
}
