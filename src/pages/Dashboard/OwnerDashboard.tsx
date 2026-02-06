import {
  FiHome,
  FiUsers,
  FiShoppingCart,
  FiBarChart2,
  FiSettings,
  FiCreditCard,
  FiMenu,
  FiX,
  FiLogOut,
} from "react-icons/fi";
import { useState } from "react";
import { motion } from "framer-motion";
import { signOut } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { useNavigate } from "react-router-dom";

// Import all pages
import RestaurantPage from "../../pages/RestaurantPage";
import StaffPage from "../../pages/StaffPage";
import OrdersPage from "../../pages/OrdersPage";
import BillingPage from "../../pages/BillingPage";
import AnalyticsPage from "../../pages/AnalyticsPage";
import SettingsPage from "../../pages/SettingsPage";
import OverviewPage from "../../pages/OverviewPage";

export default function OwnerDashboard() {
  const [active, setActive] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`fixed md:static inset-y-0 left-0 transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 ease-in-out w-64 bg-blue-950 text-white flex flex-col z-50`}
      >
        <div className="p-6 text-2xl font-bold border-b border-blue-900 flex justify-between items-center">
          MenuHub
          <button
            className="md:hidden text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <FiX size={24} />
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {[
            { key: "overview", icon: <FiHome />, label: "Overview" },
            { key: "restaurant", icon: <FiShoppingCart />, label: "Restaurant" },
            { key: "staff", icon: <FiUsers />, label: "Staff" },
            { key: "orders", icon: <FiShoppingCart />, label: "Orders" },
            { key: "billing", icon: <FiCreditCard />, label: "Billing" },
            { key: "analytics", icon: <FiBarChart2 />, label: "Analytics" },
            { key: "settings", icon: <FiSettings />, label: "Settings" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setActive(item.key)}
              className={`flex items-center gap-2 p-2 rounded-md w-full transition ${
                active === item.key ? "bg-blue-900" : "hover:bg-blue-800"
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="relative flex items-center justify-between bg-gray-800 shadow px-6 py-4">
          <div className="flex items-center gap-4 relative w-full">
            <button
              className="md:hidden text-white mt-1"
              onClick={() => setSidebarOpen(true)}
            >
              <FiMenu size={22} />
            </button>
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: ["-100%", "100%"] }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
              className="overflow-hidden whitespace-nowrap"
            >
              <motion.h1
                className="text-xl md:text-2xl font-bold text-white inline-block mr-8"
              >
                Restaurant's Owner Dashboard
              </motion.h1>
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
              className="absolute bottom-0 left-6 text-sm text-gray-300"
            >
              Manage your restaurant, staff, orders, billing, and analytics all in one place.
            </motion.p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-md transition md:px-4 md:py-2 md:mt-0 mt-1 text-sm md:text-base"
          >
            <FiLogOut /> Logout
          </button>
        </header>

        <main className="flex-1 p-6">
          {active === "overview" && <OverviewPage />}
          {active === "restaurant" && <RestaurantPage />}
          {active === "staff" && <StaffPage />}
          {active === "orders" && <OrdersPage />}
          {active === "billing" && <BillingPage />}
          {active === "analytics" && <AnalyticsPage />}
          {active === "settings" && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}