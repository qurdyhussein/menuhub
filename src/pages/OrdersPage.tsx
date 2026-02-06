import { useState, useEffect } from "react";
import { db, auth } from "../lib/firebase";
import {
  collection,
  onSnapshot,
  query,
  where,
  updateDoc,
  doc,
} from "firebase/firestore";
import { motion } from "framer-motion";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, "orders"),
      where("ownerId", "==", user.uid)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setOrders(data);
    });

    return () => unsub();
  }, []);

  async function updateStatus(id: string, status: string) {
    try {
      await updateDoc(doc(db, "orders", id), { status });
    } catch (error) {
      console.error("Failed to update order status", error);
    }
  }

  function getStatusColor(status: string) {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <h2 className="text-2xl font-bold text-indigo-900 mb-4">Orders</h2>
      <p className="text-gray-600 mb-6">
        View and manage customer orders in real-time.
      </p>

      <div className="space-y-4">
        {orders.map((order) => (
          <motion.div
            key={order.id}
            whileHover={{ scale: 1.02 }}
            className="bg-gray-50 p-4 rounded-md shadow-sm flex justify-between items-center"
          >
            <div>
              <p className="font-semibold text-gray-800">
                Customer: {order.customer}
              </p>
              <p className="text-sm text-gray-600">
                Items: {order.items?.join(", ")}
              </p>
              <p className="text-sm text-gray-600">
                Total: TZS {order.total}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                  order.status
                )}`}
              >
                {order.status}
              </span>
              {order.status === "pending" && (
                <button
                  onClick={() => updateStatus(order.id, "completed")}
                  className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded-md text-sm"
                >
                  Mark Completed
                </button>
              )}
              {order.status === "pending" && (
                <button
                  onClick={() => updateStatus(order.id, "cancelled")}
                  className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-md text-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}