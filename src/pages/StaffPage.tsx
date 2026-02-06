import { useState, useEffect } from "react";
import { db, auth } from "../lib/firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { motion } from "framer-motion";
import { FiUserPlus, FiTrash2 } from "react-icons/fi";

export default function StaffPage() {
  const [staffList, setStaffList] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("waiter");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, "staff"),
      where("ownerId", "==", user.uid)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setStaffList(data);
    });

    return () => unsub();
  }, []);

  async function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("No authenticated user");

      await addDoc(collection(db, "staff"), {
        name,
        role,
        ownerId: user.uid,
        createdAt: new Date(),
      });

      setName("");
      setRole("waiter");
    } catch (error: any) {
      setErr(error.message ?? "Failed to add staff");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteStaff(id: string) {
    try {
      await deleteDoc(doc(db, "staff", id));
    } catch (error) {
      console.error("Failed to delete staff", error);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <h2 className="text-2xl font-bold text-indigo-900 mb-4">
        Staff Management
      </h2>
      <p className="text-gray-600 mb-6">
        Add and manage your restaurant staff below.
      </p>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}

      <form onSubmit={handleAddStaff} className="flex gap-4 mb-6">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
          placeholder="Staff name"
          required
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
        >
          <option value="waiter">Waiter</option>
          <option value="cashier">Cashier</option>
          <option value="manager">Manager</option>
        </select>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md flex items-center gap-2"
        >
          <FiUserPlus />
          {loading ? "Adding..." : "Add"}
        </motion.button>
      </form>

      <div className="space-y-3">
        {staffList.map((staff) => (
          <motion.div
            key={staff.id}
            whileHover={{ scale: 1.02 }}
            className="flex items-center justify-between bg-gray-50 p-3 rounded-md shadow-sm"
          >
            <div>
              <p className="font-semibold text-gray-800">{staff.name}</p>
              <p className="text-sm text-gray-600">{staff.role}</p>
            </div>
            <button
              onClick={() => handleDeleteStaff(staff.id)}
              className="text-red-600 hover:text-red-800"
            >
              <FiTrash2 />
            </button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}