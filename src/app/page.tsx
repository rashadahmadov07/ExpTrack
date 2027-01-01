"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
console.log("Sidebar component:", Sidebar);
console.log("Sidebar default export:", Sidebar.default);
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Subscription, Expense, DateRange } from "@/types/finance";


export default function Home() {
  const supabase = createClient();
  const router = useRouter();

 const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const loadSubscriptions = async () => {
    const { data: { user }, error: userError } =
  await supabase.auth.getUser();

if (userError || !user) {
  console.error("User authentication error:", userError?.message);
  return;
}

const { data, error } = await supabase
  .from("subscriptions")
  .select("*")
  .eq("user_id", user.id)
  .order("renewal_date", { ascending: true });
  

  if (error) {
    console.error("Error loading subscriptions:", error.message);
    return;
  }

  setSubscriptions(
    data.map((subscription) => ({
      id: subscription.id,
      name: subscription.name,
      category: subscription.category,
      price: Number(subscription.price),
      date: subscription.renewal_date,
      billingFrequency: subscription.billing_frequency,
      color: "bg-blue-500",
    }))
  );
};

const loadExpenses = async () => {
  // Get the currently logged-in user
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError || !user) {
    console.error("User authentication error:", userError?.message);
    return;
  }

  // Load expenses belonging to this user
  const { data, error } = await supabase
  .from("expenses")
  .select("*")
  .eq("user_id", user.id)
  .order("expense_date", { ascending: false });

  if (error) {
    console.error("Error loading expenses:", error.message);
    return;
  }



  // Display existing database expenses
  setExpenses(
    data.map((expense) => ({
      id: expense.id,
      name: expense.name,
      category: expense.category,
      amount: Number(expense.amount),
      date: expense.expense_date,
    }))
  );
};
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | null>(null);
useEffect(() => {
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = new Date();

  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);

  setDateRange({
    today: formatDate(today),
    nextWeek: formatDate(nextWeek),
  });
}, []);

useEffect(() => {
  loadSubscriptions();
}, []);

useEffect(() => {
  loadExpenses();
}, []);

  const totalMonthlySpending = subscriptions.reduce(
  (total, subscription) => {
    const monthlyPrice =
      subscription.billingFrequency === "yearly"
        ? subscription.price / 12
        : subscription.billingFrequency === "quarterly"
        ? subscription.price / 3
        : subscription.price;

    return total + monthlyPrice;
  },
  0
);

const totalExpenses = expenses.reduce(
  (total, expense) => total + expense.amount,
  0
);

const [currentMonth, setCurrentMonth] = useState("");

useEffect(() => {
  const today = new Date();

  setCurrentMonth(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`
  );
}, []);

const monthlyExpenses = expenses
  .filter((expense) => expense.date.startsWith(currentMonth))
  .reduce((total, expense) => total + expense.amount, 0);

const totalMonthlyExpenses = monthlyExpenses + totalMonthlySpending;

const spendingItems = [
  ...expenses
    .filter((expense) => expense.date.startsWith(currentMonth))
    .map((expense) => ({
      category: expense.category,
      amount: expense.amount,
    })),

  ...subscriptions.map((subscription) => ({
    category: subscription.category,
    amount:
      subscription.billingFrequency === "yearly"
        ? subscription.price / 12
        : subscription.billingFrequency === "quarterly"
        ? subscription.price / 3
        : subscription.price,
  })),
];

const categoryBreakdown = spendingItems.reduce(
  (result, item) => {
    result[item.category] = (result[item.category] || 0) + item.amount;
    return result;
  },
  {} as Record<string, number>
);

const monthlySpendingData = Array.from({ length: 6 }, (_, index) => {
  if (!currentMonth) {
  return {
    month: "",
    expenses: 0,
    subscriptions: 0,
    total: 0,
  };
}

const [year, month] = currentMonth.split("-").map(Number);
const date = new Date(year, month - 1, 1);
date.setMonth(date.getMonth() - (5 - index));

  const monthKey = `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;

  const monthName = date.toLocaleString("en-US", {
    month: "short",
  });

  const expenseTotal = expenses
    .filter((expense) => expense.date.startsWith(monthKey))
    .reduce((total, expense) => total + expense.amount, 0);

  const subscriptionTotal = totalMonthlySpending;

  return {
    month: monthName,
    expenses: expenseTotal,
    subscriptions: subscriptionTotal,
    total: expenseTotal + subscriptionTotal,
  };
});

const categoryPercentages = Object.entries(categoryBreakdown)
  .map(([name, amount]) => ({
    name,
    amount,
    percentage:
      totalMonthlyExpenses > 0
        ? (amount / totalMonthlyExpenses) * 100
        : 0,
  }))
  .sort((a, b) => b.amount - a.amount);


const transactions = [...expenses]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((expense) => ({
    id: expense.id,
    name: expense.name,
    category: expense.category,
    date: expense.date,
    amount: `-$${expense.amount.toFixed(2)}`,
  }));
const upcomingPayments = dateRange
  ? subscriptions
      .filter(
        (subscription) =>
          subscription.date >= dateRange.today &&
          subscription.date <= dateRange.nextWeek
      )
      .reduce((total, subscription) => total + subscription.price, 0)
  : 0;
const [editingSubscriptionId, setEditingSubscriptionId] = useState<number | null>(null);
const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);
const [newSubscription, setNewSubscription] = useState({
  name: "",
  category: "",
  price: "",
  date: "",
  billingFrequency: "monthly",
});
const [newExpense, setNewExpense] = useState({
  name: "",
  category: "",
  amount: "",
  date: "",
});
const handleAddSubscription = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

const updatedItem = {
  name: newSubscription.name.trim(),
  category: newSubscription.category.trim(),
  price: Number(newSubscription.price),
  date: newSubscription.date,
  billingFrequency: newSubscription.billingFrequency,
  color: "bg-blue-500",
};

 if (editingSubscriptionId !== null) {
  const { data: { user }, error: userError } =
  await supabase.auth.getUser();

if (userError || !user) {
  console.error("User authentication error:", userError?.message);
  return;
}

  const { data, error } = await supabase
    .from("subscriptions")
    .update({
      name: updatedItem.name,
      category: updatedItem.category,
      price: updatedItem.price,
      renewal_date: updatedItem.date,
      billing_frequency: updatedItem.billingFrequency,
    })
  .eq("id", editingSubscriptionId)
  .eq("user_id", user.id)
  .select()
  .single();
  if (error) {
    console.error("Error updating subscription:", error.message);
    return;
  }

  setSubscriptions((currentSubscriptions) =>
    currentSubscriptions.map((subscription) =>
      subscription.id === editingSubscriptionId
        ? {
            ...subscription,
            name: data.name,
            category: data.category,
            price: Number(data.price),
            date: data.renewal_date,
            billingFrequency: data.billing_frequency,
          }
        : subscription
    )
  );

} else {
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("User authentication error:", userError?.message);
    return;
  }

  const { data, error } = await supabase
    .from("subscriptions")
    .insert({
      name: updatedItem.name,
      category: updatedItem.category,
      price: updatedItem.price,
      renewal_date: updatedItem.date,
      billing_frequency: updatedItem.billingFrequency,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error("Error saving subscription:", error.message);
    return;
  }

  setSubscriptions((currentSubscriptions) => [
    ...currentSubscriptions,
    {
      id: data.id,
      name: data.name,
      category: data.category,
      price: Number(data.price),
      date: data.renewal_date,
      billingFrequency: data.billing_frequency,
      color: "bg-blue-500",
    },
  ]);
}

  setNewSubscription({
    name: "",
    category: "",
    price: "",
    date: "",
    billingFrequency: "monthly",
  });

  setEditingSubscriptionId(null);
  setIsFormOpen(false);
};


const handleAddExpense = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError || !user) {
    console.error("User authentication error:", userError?.message);
    return;
  }

  const updatedItem = {
    name: newExpense.name.trim(),
    category: newExpense.category.trim(),
    amount: Number(newExpense.amount),
    date: newExpense.date,
  };

  if (editingExpenseId !== null) {
    // Update an existing expense in Supabase
    const { data, error } = await supabase
      .from("expenses")
      .update({
        name: updatedItem.name,
        category: updatedItem.category,
        amount: updatedItem.amount,
        expense_date: updatedItem.date,
      })
      .eq("id", editingExpenseId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error updating expense:", error.message);
      return;
    }

    setExpenses((currentExpenses) =>
      currentExpenses.map((expense) =>
        expense.id === editingExpenseId
          ? {
              ...expense,
              name: data.name,
              category: data.category,
              amount: Number(data.amount),
              date: data.expense_date,
            }
          : expense
      )
    );
  } else {
    // Insert a new expense into Supabase
    const { data, error } = await supabase
      .from("expenses")
      .insert({
        name: updatedItem.name,
        category: updatedItem.category,
        amount: updatedItem.amount,
        expense_date: updatedItem.date,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error("Error saving expense:", error.message);
      return;
    }

    setExpenses((currentExpenses) => [
      ...currentExpenses,
      {
        id: data.id,
        name: data.name,
        category: data.category,
        amount: Number(data.amount),
        date: data.expense_date,
      },
    ]);
  }

  setNewExpense({
    name: "",
    category: "",
    amount: "",
    date: "",
  });

  setEditingExpenseId(null);
  setIsExpenseFormOpen(false);
};

 return (
  <main className="min-h-screen bg-slate-50 text-slate-900 flex">

    {/* Subscription modal */}
    {isFormOpen && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-xl">

          <h2 className="text-2xl font-bold mb-6">
            {editingSubscriptionId !== null ? "Edit Subscription" : "Add New Subscription"}
          </h2>

          <form onSubmit={handleAddSubscription} className="space-y-4">

            <input
              type="text"
              placeholder="Subscription name"
              value={newSubscription.name}
              onChange={(e) =>
                setNewSubscription({ ...newSubscription, name: e.target.value })
              }
              required
              className="w-full border rounded-lg p-3"
            />

            <input
              type="text"
              placeholder="Category"
              value={newSubscription.category}
              onChange={(e) =>
                setNewSubscription({ ...newSubscription, category: e.target.value })
              }
              required
              className="w-full border rounded-lg p-3"
            />

            <select
  value={newSubscription.billingFrequency}
  onChange={(e) =>
    setNewSubscription({
      ...newSubscription,
      billingFrequency: e.target.value,
    })
  }
  required
  className="w-full border rounded-lg p-3"
>
  <option value="monthly">Monthly</option>
  <option value="quarterly">Quarterly</option>
  <option value="yearly">Yearly</option>
</select>

            <input
              type="number"
              placeholder="Price"
              min="0"
              step="0.01"
              value={newSubscription.price}
              onChange={(e) =>
                setNewSubscription({ ...newSubscription, price: e.target.value })
              }
              required
              className="w-full border rounded-lg p-3"
            />

            <input
              type="date"
              value={newSubscription.date}
              onChange={(e) =>
                setNewSubscription({ ...newSubscription, date: e.target.value })
              }
              required
              className="w-full border rounded-lg p-3"
            />

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false);
                  setEditingSubscriptionId(null);
                  setNewSubscription({
  name: "",
  category: "",
  price: "",
  date: "",
  billingFrequency: "monthly",
});
                }}
                className="w-1/2 border rounded-lg p-3"
              >
                Cancel
              </button>

              <button type="submit" className="w-1/2 bg-blue-600 text-white rounded-lg p-3">
                Save
              </button>
            </div>

          </form>
        </div>
      </div>
    )}

    {/* Expense modal */}
    {isExpenseFormOpen && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-xl">

          <h2 className="text-2xl font-bold mb-6">Add New Expense</h2>

          <form onSubmit={handleAddExpense} className="space-y-4">

            <input
              type="text"
              placeholder="Expense name"
              value={newExpense.name}
              onChange={(e) =>
                setNewExpense({ ...newExpense, name: e.target.value })
              }
              required
              className="w-full border rounded-xl px-4 py-3"
            />

            <select
              value={newExpense.category}
              onChange={(e) =>
                setNewExpense({ ...newExpense, category: e.target.value })
              }
              required
              className="w-full border rounded-xl px-4 py-3"
            >
              <option value="">Select a category</option>
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Shopping">Shopping</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Bills">Bills</option>
              <option value="Health">Health</option>
              <option value="Other">Other</option>
            </select>

            <input
              type="number"
              placeholder="Amount ($)"
              min="0.01"
              step="0.01"
              value={newExpense.amount}
              onChange={(e) =>
                setNewExpense({ ...newExpense, amount: e.target.value })
              }
              required
              className="w-full border rounded-xl px-4 py-3"
            />

            <input
              type="date"
              value={newExpense.date}
              onChange={(e) =>
                setNewExpense({ ...newExpense, date: e.target.value })
              }
              required
              className="w-full border rounded-xl px-4 py-3"
            />

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsExpenseFormOpen(false);
                  setNewExpense({ name: "", category: "", amount: "", date: "" });
                }}
                className="flex-1 border rounded-xl py-3"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="flex-1 bg-green-600 text-white rounded-xl py-3"
              >
                Save Expense
              </button>
            </div>

          </form>
        </div>
      </div>
    )}  
      
{/* Sidebar */}
<Sidebar />

      {/* Main content */}
      <section className="flex-1 p-6 md:p-10">

        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-2xl font-bold">Dashboard</h2>
            <p className="text-slate-500 mt-1">
              Welcome back! Here's your financial overview.
            </p>
          </div>
<button
  onClick={() => setIsExpenseFormOpen(true)}
  className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-medium transition"
>
  + Add Expense
</button>

<button
  onClick={() => setIsFormOpen(true)}
  className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700"
>
  + Add subscription
</button>

{/* Logout button */}
<button
  onClick={async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error.message);
      return;
    }

    router.replace("/login");
    router.refresh();
  }}
  className="bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-xl"
>
  Logout
</button>

        </header>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

{[
  { title: "Total expenses", value: `$${totalExpenses.toFixed(2)}` },
  { title: "Subscriptions", value: `$${totalMonthlySpending.toFixed(2)}` },
  { title: "Upcoming payments", value: `$${upcomingPayments.toFixed(2)}` },
  { title: "Active subscriptions", value: subscriptions.length.toString() },
].map((item) => (
            <div key={item.title} className="bg-white p-6 rounded-2xl border border-slate-200">
              <p className="text-sm text-slate-500">{item.title}</p>
              <h3 className="text-2xl font-bold mt-3">{item.value}</h3>
            </div>
          ))}

        </div>

        {/* Main dashboard columns */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* Subscriptions */}
          <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">

            <div className="flex justify-between mb-6">
              <h3 className="font-bold text-lg">Upcoming subscriptions</h3>
              <span className="text-blue-600 text-sm">View all</span>
            </div>

            <div className="space-y-5">
              {subscriptions.map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${item.color}`} />
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-slate-500">{item.category}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">

  <div className="text-right">
    <p className="font-semibold">${item.price.toFixed(2)}</p>
    <p className="text-sm text-slate-500">{item.date}</p>
  </div>
<button
  type="button"
  onClick={() => {
    setEditingSubscriptionId(item.id);

    setNewSubscription({
  name: item.name,
  category: item.category,
  price: String(item.price),
  date: item.date,
  billingFrequency: item.billingFrequency,
});

    setIsFormOpen(true);
  }}
  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
>
  Edit
</button>
  <button
onClick={async () => {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError || !user) {
    console.error("User authentication error:", userError?.message);
    return;
  }

  const { error } = await supabase
    .from("subscriptions")
    .delete()
    .eq("id", item.id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error deleting subscription:", error.message);
    return;
  }

  setSubscriptions((currentSubscriptions) =>
    currentSubscriptions.filter(
      (subscription) => subscription.id !== item.id
    )
  );
}}
    className="text-red-500 hover:text-red-700 text-sm font-medium"
  >
    Delete
  </button>

</div>
                </div>
              ))}
            </div>
          </div>

          {/* Spending summary */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="font-bold text-lg mb-6">Spending summary</h3>

            <p className="text-sm text-slate-500">
  Monthly Spending Estimate
</p>

<h2 className="text-3xl font-bold mt-2">
  ${totalMonthlyExpenses.toFixed(2)}
</h2>

            <div className="mt-8 space-y-5">
              {categoryPercentages.map((item, index) => (
                <div key={item.name}>
                  <div className="flex justify-between text-sm mb-2">
  <span>{item.name}</span>
  <span className="font-semibold">
  ${item.amount.toFixed(2)} · {item.percentage.toFixed(1)}%
</span>
</div>

                  <div className="h-2 bg-slate-100 rounded-full">
                    <div
                     className={`h-2 rounded-full ${
  ["bg-blue-500", "bg-green-500", "bg-purple-500", "bg-orange-500"][index % 4]
}`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

{/* Monthly Spending Trends */}
<div className="bg-white rounded-2xl border border-slate-200 p-6 mt-6">

  <h3 className="font-bold text-lg mb-2">
    Monthly Spending Trends
  </h3>

  <p className="text-sm text-slate-500 mb-6">
    Everyday expenses and estimated subscription costs
  </p>

  <div className="w-full h-80">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={monthlySpendingData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip
          formatter={(value) =>
            `$${Number(value).toFixed(2)}`
          }
        />
        <Bar
          dataKey="expenses"
          stackId="spending"
          fill="#3B82F6"
          name="Everyday expenses"
        />
        <Bar
          dataKey="subscriptions"
          stackId="spending"
          fill="#8B5CF6"
          name="Subscriptions (estimated)"
        />
      </BarChart>
    </ResponsiveContainer>
  </div>

</div>

{/* All Expenses */}
<div className="bg-white rounded-2xl border border-slate-200 p-6 mt-6">

  <h3 className="font-bold text-lg mb-6">All Expenses</h3>

  <div className="space-y-4">

    {expenses.length === 0 ? (
      <p className="text-slate-500 text-sm">
        No expenses added yet.
      </p>
    ) : (
      [...expenses]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((expense) => (
        <div
          key={expense.id}
          className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0"
        >
          <div>
            <p className="font-semibold">{expense.name}</p>
            <p className="text-sm text-slate-500">
              {expense.category} · {expense.date}
            </p>
          </div>

<div className="flex items-center gap-4">

  <p className="font-semibold text-slate-900">
    ${expense.amount.toFixed(2)}
  </p>

  <button
    type="button"
    onClick={() => {
      setEditingExpenseId(expense.id);
      setNewExpense({
        name: expense.name,
        category: expense.category,
        amount: expense.amount.toString(),
        date: expense.date,
      });
      setIsExpenseFormOpen(true);
    }}
    className="text-blue-500 hover:text-blue-700 text-sm font-medium"
  >
    Edit
  </button>

 
<button
  type="button"
onClick={async () => {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError || !user) {
    console.error("User authentication error:", userError?.message);
    return;
  }

  const { error } = await supabase
    .from("expenses")
    .delete()
    .eq("id", expense.id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error deleting expense:", error.message);
    return;
  }

  setExpenses((currentExpenses) =>
    currentExpenses.filter((item) => item.id !== expense.id)
  );
}}
  className="text-red-500 hover:text-red-700 text-sm font-medium"
>
  Delete
</button>


</div>
        </div>
      ))
    )}

  </div>
</div>

        {/* Recent transactions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mt-6">
          <h3 className="font-bold text-lg mb-6">Recent transactions</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-slate-400 border-b">
                <tr>
                  <th className="pb-4">Description</th>
                  <th className="pb-4">Category</th>
                  <th className="pb-4">Date</th>
                  <th className="pb-4 text-right">Amount</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((item) => (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="py-4 font-medium">{item.name}</td>
                    <td className="py-4 text-slate-500">{item.category}</td>
                    <td className="py-4 text-slate-500">{item.date}</td>
                    <td className="py-4 text-right font-semibold">{item.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </section>
    </main>
  );
}
