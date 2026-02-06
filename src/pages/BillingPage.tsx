import { useState, useEffect } from "react";
import { db, auth } from "../lib/firebase";
import { doc, updateDoc, collection, getDocs } from "firebase/firestore";
import { motion } from "framer-motion";
import { FiCreditCard } from "react-icons/fi";

// Define plan features
const planFeatures: Record<string, string[]> = {
  free: [
    "1 restaurant only",
    "Basic menu management",
    "14-day free trial",
    "No analytics",
  ],
  basic: [
    "Up to 2 restaurants",
    "Menu management + staff accounts",
    "Basic analytics dashboard",
    "Email support",
  ],
  pro: [
    "Unlimited restaurants",
    "Advanced menu & staff management",
    "Full analytics with charts",
    "Priority support",
    "Custom branding",
  ],
  enterprise: [
    "Unlimited restaurants",
    "Dedicated account manager",
    "Advanced billing & invoicing",
    "Custom integrations (API)",
    "24/7 premium support",
  ],
};

// Define plan durations in days
const planDurations: Record<string, number> = {
  free: 14,
  basic: 30,
  pro: 90,
  enterprise: 365,
};

// Restaurant interface
interface Restaurant {
  id: string;
  name?: string;
  subdomain?: string;
  plan?: string;
  ownerId?: string;
  hasUsedFree?: boolean;
  [key: string]: any;
}

export default function BillingPage() {
  const [plan, setPlan] = useState("free");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      const user = auth.currentUser;
      if (!user) return;

      // Fetch restaurants owned by user
      const querySnapshot = await getDocs(collection(db, "restaurants"));
      const owned: Restaurant[] = querySnapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() } as Restaurant))
        .filter((r) => r.ownerId === user.uid);

      setRestaurants(owned);
      if (owned.length > 0) {
        setSelectedRestaurant(owned[0].id);
        setPlan(owned[0].plan ?? "free");
      }
    }
    fetchData();
  }, []);

  async function handleUpgrade(selectedPlan: string) {
    setLoading(true);
    setErr(null);
    setSuccess(null);

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("No authenticated user");
      if (!selectedRestaurant) throw new Error("No restaurant selected");

      const restaurant = restaurants.find((r) => r.id === selectedRestaurant);
      if (!restaurant) throw new Error("Restaurant not found");

      // Rule 1: Prevent downgrade to free if hasUsedFree is true
      if (selectedPlan === "free" && restaurant.hasUsedFree) {
        throw new Error("Free plan can only be used once. Please choose another plan.");
      }

      // plan lifecycle update
      const now = new Date();
      const duration = planDurations[selectedPlan] || 30;
      const end = new Date(now.getTime() + duration * 24 * 60 * 60 * 1000);

      await updateDoc(doc(db, "restaurants", selectedRestaurant), {
        plan: selectedPlan,
        featuresEnabled: planFeatures[selectedPlan],
        updatedAt: now,
        planStart: now,
        planEnd: end,
        status: "active",
        hasUsedFree: selectedPlan === "free" ? true : restaurant.hasUsedFree ?? false,
      });

      setPlan(selectedPlan);
      setSuccess(`Plan upgraded to ${selectedPlan} successfully!`);
    } catch (error: any) {
      setErr(error.message ?? "Failed to update plan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <h2 className="text-2xl font-bold text-indigo-900 mb-4 flex items-center gap-2">
        <FiCreditCard /> Billing & Subscription
      </h2>
      <p className="text-gray-600 mb-6">
        Manage your subscription plan and upgrade your restaurants.
      </p>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}
      {success && <div className="mb-4 text-green-600 text-sm">{success}</div>}

      {/* Restaurant Selector */}
      {restaurants.length > 1 && (
        <div className="mb-6">
          <label className="block text-sm text-gray-700 mb-2">Select Restaurant</label>
          <select
            value={selectedRestaurant || ""}
            onChange={(e) => setSelectedRestaurant(e.target.value)}
            className="w-full rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
          >
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.subdomain}.menuhub.umemeswahili.co.tz)
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Plan Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {Object.keys(planFeatures).map((p) => (
          <motion.div
            key={p}
            whileHover={{ scale: 1.05 }}
            className={`rounded-xl shadow-md p-6 border-2 transition ${
              plan === p ? "border-indigo-600 bg-indigo-50" : "border-gray-200 bg-white"
            }`}
          >
            <h3 className="text-xl font-bold text-indigo-800 capitalize mb-4">
              {p} Plan
            </h3>
            <ul className="list-disc pl-6 text-gray-600 space-y-1 mb-4">
              {planFeatures[p].map((feature, idx) => (
                <li key={idx}>{feature}</li>
              ))}
            </ul>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => handleUpgrade(p)}
              disabled={loading}
              className={`w-full py-2.5 rounded-md font-semibold transition ${
                plan === p
                  ? "bg-indigo-600 text-white hover:bg-indigo-500"
                  : "bg-gray-100 text-indigo-700 hover:bg-indigo-200"
              }`}
            >
              {loading ? "Processing..." : plan === p ? "Current Plan" : "Upgrade"}
            </motion.button>
          </motion.div>
        ))}
      </div>

      {/* Invoice History */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Invoice History</h3>
        <div className="bg-gray-50 p-4 rounded-md shadow-sm text-sm text-gray-600">
          <p>No invoices yet. Billing history will appear here.</p>
        </div>
      </div>
    </motion.div>
  );
}