import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function WelcomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-linear-to-r from-orange-500 via-red-600 to-pink-600 flex flex-col items-center justify-center text-white">
      {/* Logo / Title */}
      <motion.h1
        initial={{ opacity: 0, y: 40, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="text-6xl font-extrabold mb-4 tracking-tight bg-linear-to-r from-blue-800 via-orange-300 to-blue-800 bg-clip-text text-transparent animate-pulse"
      >
        Welcome to MenuHub
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
        className="text-xl mb-8 max-w-lg text-center"
      >
        The modern SaaS platform for restaurants. Manage menus, orders, and payments with ease.
      </motion.p>

      {/* Call to Action */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate("/login")}
        className="bg-yellow-400 text-black px-8 py-3 rounded-lg font-semibold shadow-lg hover:bg-yellow-300 transition"
      >
        Get Started
      </motion.button>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 px-6 w-full max-w-5xl">
        {[
          { title: "Menu Management", desc: "Create and update menus instantly." },
          { title: "Order Tracking", desc: "Track orders in real-time." },
          { title: "Payments & Reports", desc: "Handle payments and view analytics." },
        ].map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + i * 0.2, duration: 0.8 }}
            className="bg-white text-black rounded-xl shadow-lg p-6 hover:shadow-2xl transition"
          >
            <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
            <p className="text-gray-600">{feature.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <footer className="mt-20 text-sm text-gray-200">
        © {new Date().getFullYear()} MenuHub. All rights reserved.
      </footer>
    </div>
  );
}