import { useState } from "react";
import { db, auth } from "./../lib/firebase";
import { doc, setDoc, collection, getDocs } from "firebase/firestore";
import { motion } from "framer-motion";
import { FiSave } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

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
  free: 14,        // 14-day trial
  basic: 30,       // 1 month
  pro: 90,         // 3 months
  enterprise: 365, // 1 year
};

export default function RestaurantPage() {
  const [name, setName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [contact, setContact] = useState("");
  const [plan, setPlan] = useState("free"); // default plan
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    setSuccess(null);

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("No authenticated user");

      // Fetch restaurants owned by this user
      const querySnapshot = await getDocs(collection(db, "restaurants"));
      const owned = querySnapshot.docs
        .map((docSnap) => docSnap.data())
        .filter((r: any) => r.ownerId === user.uid);

      // Rule 1: Free plan can only be used once
      const hasUsedFree = owned.some((r: any) => r.hasUsedFree === true);
      if (plan === "free" && hasUsedFree) {
        throw new Error("You have already used the Free plan. Please choose another plan.");
      }

      // Rule 2: If user is still on free plan, they cannot register another restaurant
      const hasActiveFree = owned.some((r: any) => r.plan === "free" && r.status === "active");
      if (plan === "free" && hasActiveFree) {
        throw new Error("You already have a restaurant on Free plan. Upgrade first to add another.");
      }

      // unique restaurantId for multi-restaurant support
      const restaurantId = `${user.uid}-${Date.now()}`;

      // plan lifecycle
      const now = new Date();
      const duration = planDurations[plan] || 30;
      const end = new Date(now.getTime() + duration * 24 * 60 * 60 * 1000);

      await setDoc(doc(db, "restaurants", restaurantId), {
        name,
        subdomain,
        contact,
        plan,
        featuresEnabled: planFeatures[plan],
        ownerId: user.uid,
        createdAt: now,
        planStart: now,
        planEnd: end,
        status: "active",
        hasUsedFree: plan === "free" ? true : hasUsedFree,
      });

      setSuccess("Restaurant created successfully!");
      // clear form
      setName("");
      setSubdomain("");
      setContact("");
      setPlan("free");

      setTimeout(() => {
        navigate("/owner"); // redirect to dashboard overview
      }, 2000);
    } catch (error: any) {
      setErr(error.message ?? "Failed to create restaurant");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-r from-sky-400 via-pink-500 to-purple-700 px-4">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-10"
      >
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-3xl font-bold mb-6 text-center text-indigo-900"
        >
          Register Your Restaurant
        </motion.h1>
        <p className="text-center text-gray-600 mb-8">
          Fill in the details below to create your restaurant profile.
        </p>

        {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}
        {success && <div className="mb-4 text-green-600 text-sm">{success}</div>}

        <label className="block mb-4">
          <span className="text-sm text-gray-700">Restaurant Name</span>
          <input
            type="text"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>

        <label className="block mb-4">
          <span className="text-sm text-gray-700">Subdomain</span>
          <input
            type="text"
            placeholder="e.g. qurdy"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            value={subdomain}
            onChange={(e) => setSubdomain(e.target.value)}
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Your restaurant will be accessible at:{" "}
            {subdomain || "yourname"}.menuhub.umemeswahili.co.tz
          </p>
        </label>

        <label className="block mb-4">
          <span className="text-sm text-gray-700">Contact Info</span>
          <input
            type="text"
            placeholder="Phone or Email"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            required
          />
        </label>

        <label className="block mb-6">
          <span className="text-sm text-gray-700">Choose Plan</span>
          <select
            className="mt-1 w-full rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
          >
            <option value="free">Free Trial (14 days)</option>
            <option value="basic">Basic Plan (30 days)</option>
            <option value="pro">Pro Plan (90 days)</option>
            <option value="enterprise">Enterprise (365 days)</option>
          </select>
        </label>

        {/* Show features for selected plan */}
        <div className="mb-6 bg-gray-50 p-4 rounded-md shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Features for {plan.charAt(0).toUpperCase() + plan.slice(1)} Plan
          </h3>
          <ul className="list-disc pl-6 text-gray-600 space-y-1">
            {planFeatures[plan].map((feature, idx) => (
              <li key={idx}>{feature}</li>
            ))}
          </ul>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-md flex items-center justify-center gap-2 transition"
        >
          {loading ? (
            <svg
              className="animate-spin h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"
              ></path>
            </svg>
          ) : (
            <FiSave />
          )}
          {loading ? "Saving..." : "Save Restaurant"}
        </motion.button>
      </motion.form>
    </div>
  );
}