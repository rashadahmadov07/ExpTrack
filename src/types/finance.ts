export type Subscription = {
  id: number;
  name: string;
  category: string;
  price: number;
  date: string;
  billingFrequency: string;
  color: string;
};

export type Expense = {
  id: number;
  name: string;
  category: string;
  amount: number;
  date: string;
};

export type DateRange = {
  today: string;
  nextWeek: string;
};
export {};