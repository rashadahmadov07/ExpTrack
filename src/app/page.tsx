"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const initialSubscriptions = [
  { id: 1, name: "Netflix", category: "Entertainment", price: 15.99, date: "2026-12-22", color: "bg-red-500" },
  { id: 2, name: "Spotify", category: "Music", price: 10.99, date: "2026-12-25", color: "bg-green-500" },
  { id: 3, name: "ChatGPT", category: "Software", price: 20.00, date: "2026-12-28", color: "bg-gray-800" },
];
const initialExpenses = [
  {
    id: 1,
    name: "Grocery shopping",
    category: "Food",
    amount: 42.50,
    date: "2026-12-17",
  },
  {
    id: 2,
    name: "Restaurant",
    category: "Food",
    amount: 28.00,
    date: "2026-12-18",
  },
  {
    id: 3,
    name: "Bus ticket",
    category: "Transport",
    amount: 2.50,
    date: "2026-12-19",
  },
];



export default function Home() {
  const supabase = createClient();
  const router = useRouter();

  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
  const loadSubscriptions = async () => {
  const { data, error } = await supabase
    .from("subscriptions")
    .select("*")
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
    .order("expense_date", { ascending: false });

  if (error) {
    console.error("Error loading expenses:", error.message);
    return;
  }

  // If the database is empty, save our three sample expenses
  if (data.length === 0) {
    const { data: insertedExpenses, error: insertError } =
      await supabase
        .from("expenses")
        .insert(
          initialExpenses.map((expense) => ({
            name: expense.name,
            category: expense.category,
            amount: expense.amount,
            expense_date: expense.date,
            user_id: user.id,
          }))
        )
        .select();

    if (insertError) {
      console.error("Error saving sample expenses:", insertError.message);
      return;
    }

    setExpenses(
      insertedExpenses.map((expense) => ({
        id: expense.id,
        name: expense.name,
        category: expense.category,
        amount: Number(expense.amount),
        date: expense.expense_date,
      }))
    );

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
  const [expenses, setExpenses] = useState(initialExpenses);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{
  today: string;
  nextWeek: string;
} | null>(null);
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
  (total, subscription) => total + subscription.price,
  0
);
const totalExpenses = expenses.reduce(
  (total, expense) => total + expense.amount,
  0
);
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
    color: "bg-blue-500",
  };

 if (editingSubscriptionId !== null) {
  const { data, error } = await supabase
    .from("subscriptions")
    .update({
      name: updatedItem.name,
      category: updatedItem.category,
      price: updatedItem.price,
      renewal_date: updatedItem.date,
    })
    .eq("id", editingSubscriptionId)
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
      color: "bg-blue-500",
    },
  ]);
}

  setNewSubscription({
    name: "",
    category: "",
    price: "",
    date: "",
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
                  setNewSubscription({ name: "", category: "", price: "", date: "" });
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
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 p-6 flex-col">
        <h1 className="text-2xl font-bold text-blue-600 mb-10">
          ExpTrack.
        </h1>

        <p className="text-xs font-semibold text-slate-400 mb-4">
          MENU
        </p>

        <nav className="space-y-2">
          {["Dashboard", "Subscriptions", "Transactions", "Analytics", "Settings"].map((item, index) => (
            <div
              key={item}
              className={`p-3 rounded-lg cursor-pointer ${
                index === 0
                  ? "bg-blue-50 text-blue-600 font-semibold"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {item}
            </div>
          ))}
        </nav>

        <div className="mt-auto text-xs text-slate-400">
          ExpTrack © 2026
        </div>
      </aside>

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
    });

    setIsFormOpen(true);
  }}
  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
>
  Edit
</button>
  <button
onClick={async () => {
  const { error } = await supabase
    .from("subscriptions")
    .delete()
    .eq("id", item.id);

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

            <p className="text-sm text-slate-500">This month</p>
            <h2 className="text-3xl font-bold mt-2">$1,245.80</h2>

            <div className="mt-8 space-y-5">
              {[
                { name: "Housing", value: "45%", width: "45%", color: "bg-blue-500" },
                { name: "Food", value: "25%", width: "25%", color: "bg-green-500" },
                { name: "Subscriptions", value: "15%", width: "15%", color: "bg-purple-500" },
                { name: "Other", value: "15%", width: "15%", color: "bg-orange-500" },
              ].map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between text-sm mb-2">
                    <span>{item.name}</span>
                    <span className="font-semibold">{item.value}</span>
                  </div>

                  <div className="h-2 bg-slate-100 rounded-full">
                    <div
                      className={`h-2 rounded-full ${item.color}`}
                      style={{ width: item.width }}
                    />
                  </div>
                </div>
              ))}
            </div>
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
    const { error } = await supabase
      .from("expenses")
      .delete()
      .eq("id", expense.id);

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
