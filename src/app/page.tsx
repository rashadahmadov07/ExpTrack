"use client";
import { useState } from "react";
const initialSubscriptions = [
  { id: 1, name: "Netflix", category: "Entertainment", price: 15.99, date: "2026-12-22", color: "bg-red-500" },
  { id: 2, name: "Spotify", category: "Music", price: 10.99, date: "2026-12-25", color: "bg-green-500" },
  { id: 3, name: "ChatGPT", category: "Software", price: 20.00, date: "2026-12-28", color: "bg-gray-800" },
];

const transactions = [
  { name: "Netflix", category: "Entertainment", date: "Dec 18, 2026", amount: "-$15.99" },
  { name: "Grocery shopping", category: "Food", date: "Dec 17, 2026", amount: "-$42.50" },
  { name: "Spotify", category: "Music", date: "Dec 15, 2026", amount: "-$10.99" },
  { name: "Gym membership", category: "Fitness", date: "Dec 12, 2026", amount: "-$35.00" },
];

export default function Home() {
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);
const [isFormOpen, setIsFormOpen] = useState(false);
const [editingSubscriptionId, setEditingSubscriptionId] = useState<number | null>(null);
const [newSubscription, setNewSubscription] = useState({
  name: "",
  category: "",
  price: "",
  date: "",
});
const handleAddSubscription = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const updatedItem = {
    name: newSubscription.name.trim(),
    category: newSubscription.category.trim(),
    price: Number(newSubscription.price),
    date: newSubscription.date,
    color: "bg-blue-500",
  };

  if (editingSubscriptionId !== null) {
    setSubscriptions((currentSubscriptions) =>
      currentSubscriptions.map((subscription) =>
        subscription.id === editingSubscriptionId
          ? { ...subscription, ...updatedItem }
          : subscription
      )
    );
  } else {
    setSubscriptions((currentSubscriptions) => [
      ...currentSubscriptions,
      { ...updatedItem, id: Date.now() },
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
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex">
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
    setNewSubscription({
      ...newSubscription,
      name: e.target.value,
    })
  }
   required
  className="w-full border rounded-lg p-3"
/>

<input
  type="text"
  placeholder="Category"
  value={newSubscription.category}
  onChange={(e) =>
    setNewSubscription({
      ...newSubscription,
      category: e.target.value,
    })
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
    setNewSubscription({
      ...newSubscription,
      price: e.target.value,
    })
  }
   required
  className="w-full border rounded-lg p-3"
/>

<input
  type="date"
  value={newSubscription.date}
  onChange={(e) =>
    setNewSubscription({
      ...newSubscription,
      date: e.target.value,
    })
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
  });
}}
            className="w-1/2 border rounded-lg p-3"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="w-1/2 bg-blue-600 text-white rounded-lg p-3"
          >
            Save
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
  onClick={() => setIsFormOpen(true)}
  className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700"
>
  + Add subscription
</button>
        </header>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

          {[
            { title: "Total expenses", value: "$1,245.80" },
            { title: "Subscriptions", value: "$104.97" },
            { title: "Upcoming payments", value: "$46.98" },
            { title: "Active subscriptions", value: "8" },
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
    onClick={() =>
      setSubscriptions((currentSubscriptions) =>
        currentSubscriptions.filter(
          (subscription) => subscription.id !== item.id
        )
      )
    }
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
                  <tr key={item.name} className="border-b last:border-0">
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
