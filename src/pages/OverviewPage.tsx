import { useState, useEffect } from "react";
import { db, auth } from "../lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function OverviewPage() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [salesData, setSalesData] = useState<Record<string, any[]>>({});

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Fetch all restaurants for this owner
    const restaurantsQuery = query(
      collection(db, "restaurants"),
      where("ownerId", "==", user.uid)
    );
    const unsubRestaurants = onSnapshot(restaurantsQuery, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRestaurants(data);
    });

    // Fetch sales per restaurant
    const salesQuery = query(collection(db, "sales"), where("ownerId", "==", user.uid));
    const unsubSales = onSnapshot(salesQuery, (snapshot) => {
      const grouped: Record<string, any[]> = {};
      snapshot.docs.forEach((doc) => {
        const sale = doc.data();
        const rid = sale.restaurantId;
        if (!grouped[rid]) grouped[rid] = [];
        grouped[rid].push(sale);
      });
      setSalesData(grouped);
    });

    return () => {
      unsubRestaurants();
      unsubSales();
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="p-6"
    >
      <h2 className="text-2xl font-bold text-indigo-900 mb-6">Overview</h2>

      {restaurants.length === 0 && (
        <p className="text-gray-600">No restaurants registered yet.</p>
      )}

      <div className="space-y-10">
        {restaurants.map((restaurant) => (
          <div key={restaurant.id}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Restaurant Summary */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-linear-to-r from-indigo-500 to-indigo-700 text-white p-6 rounded-xl shadow-lg"
              >
                <h3 className="text-lg font-semibold">Restaurant Summary</h3>
                <p>Name: {restaurant.name}</p>
                <p>Subdomain: {restaurant.subdomain}</p>
                <p>Plan: {restaurant.plan}</p>
              </motion.div>

              {/* Quick Stats */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-linear-to-r from-green-400 to-green-600 text-white p-6 rounded-xl shadow-lg"
              >
                <h3 className="text-lg font-semibold">Quick Stats</h3>
                <p>Staff: {restaurant.staffCount ?? 0}</p>
                <p>Orders Today: {restaurant.ordersToday ?? 0}</p>
              </motion.div>

              {/* Plan Status */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-linear-to-r from-pink-500 to-red-600 text-white p-6 rounded-xl shadow-lg"
              >
                <h3 className="text-lg font-semibold">Plan Status</h3>
                <p>{restaurant.plan} active</p>
                <p>Trial: {restaurant.plan === "free" ? "14 days left" : "—"}</p>
              </motion.div>
            </div>

            {/* Analytics Snapshot */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-3">
                Sales Snapshot ({restaurant.name})
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={salesData[restaurant.id] || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#6366F1"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}