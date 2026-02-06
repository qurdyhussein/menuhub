import { useState } from "react";
import { motion } from "framer-motion";
import { FiSettings } from "react-icons/fi";

export default function SettingsPage() {
  const [themeColor, setThemeColor] = useState("indigo");
  const [notifications, setNotifications] = useState(true);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSuccess("Settings updated successfully!");
    setTimeout(() => setSuccess(null), 3000);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <h2 className="text-2xl font-bold text-indigo-900 mb-4 flex items-center gap-2">
        <FiSettings /> Settings
      </h2>
      <p className="text-gray-600 mb-6">
        Manage your profile, branding, and preferences.
      </p>

      {success && <div className="mb-4 text-green-600 text-sm">{success}</div>}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Section */}
        <div className="bg-gray-50 p-4 rounded-md shadow-sm">
          <h3 className="text-lg font-semibold mb-3">Profile</h3>
          <label className="block mb-3 text-sm text-gray-700">
            Email (read-only for now)
          </label>
          <input
            type="email"
            value="owner@example.com"
            readOnly
            className="w-full rounded-md border px-3 py-2 bg-gray-100 text-gray-600"
          />
          <p className="text-xs text-gray-500 mt-1">
            Email updates will be available soon.
          </p>
        </div>

        {/* Branding Section */}
        <div className="bg-gray-50 p-4 rounded-md shadow-sm">
          <h3 className="text-lg font-semibold mb-3">Branding</h3>
          <label className="block mb-2 text-sm text-gray-700">Theme Color</label>
          <select
            value={themeColor}
            onChange={(e) => setThemeColor(e.target.value)}
            className="w-full rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="indigo">Indigo</option>
            <option value="green">Green</option>
            <option value="pink">Pink</option>
            <option value="red">Red</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            This will affect your dashboard theme.
          </p>
        </div>

        {/* Notifications Section */}
        <div className="bg-gray-50 p-4 rounded-md shadow-sm">
          <h3 className="text-lg font-semibold mb-3">Notifications</h3>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={notifications}
              onChange={() => setNotifications(!notifications)}
              className="rounded"
            />
            Enable email notifications
          </label>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-md flex items-center justify-center gap-2 transition"
        >
          Save Settings
        </motion.button>
      </form>
    </motion.div>
  );
}