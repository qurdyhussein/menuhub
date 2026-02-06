import { useState, useEffect } from "react";
import { db, auth } from "../lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function AnalyticsPage() {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [menuData, setMenuData] = useState<any[]>([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Sales listener
    const salesQuery = query(
      collection(db, "sales"),
      where("ownerId", "==", user.uid)
    );
    const unsubSales = onSnapshot(salesQuery, (snapshot) => {
      const data = snapshot.docs.map((doc) => doc.data());
      setSalesData(data);
    });

    // Menu items listener
    const menuQuery = query(
      collection(db, "menuItems"),
      where("ownerId", "==", user.uid)
    );
    const unsubMenu = onSnapshot(menuQuery, (snapshot) => {
      const data = snapshot.docs.map((doc) => doc.data());
      setMenuData(data);
    });

    return () => {
      unsubSales();
      unsubMenu();
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <h2 className="text-2xl font-bold text-indigo-900 mb-4">Analytics</h2>
      <p className="text-gray-600 mb-6">
        Track your restaurant performance with modern charts.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Sales Trend */}
        <div className="bg-gray-50 p-4 rounded-md shadow-sm">
          <h3 className="text-lg font-semibold mb-3">Sales Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={salesData}>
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

        {/* Top Menu Items */}
        <div className="bg-gray-50 p-4 rounded-md shadow-sm">
          <h3 className="text-lg font-semibold mb-3">Top Menu Items</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={menuData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="item" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-8">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md font-semibold"
        >
          Export Report
        </motion.button>
      </div>
    </motion.div>
  );
}