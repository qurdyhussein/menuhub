import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiLogIn, FiEye, FiEyeOff } from "react-icons/fi";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      // Sign in with Firebase Auth
      const cred = await signInWithEmailAndPassword(auth, email, password);

      // ✅ Soma role kutoka Firestore
      const userDoc = await getDoc(doc(db, "users", cred.user.uid));
      const role = userDoc.exists() ? userDoc.data()?.role : undefined;

      if (role === "superAdmin") navigate("/admin");
      else if (role === "owner") navigate("/owner");
      else if (role === "staff") navigate("/tenant");
      else navigate("/unauthorized");
    } catch (error: any) {
      setErr(error.message ?? "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side image */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
        className="hidden md:flex w-1/2 bg-cover bg-center"
        style={{ backgroundImage: "url('/p1.jpg')" }}
      />

      {/* Right side form */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
        className="flex w-full md:w-1/2 items-center justify-center px-6 bg-linear-to-r from-blue-900 via-blue-800 to-indigo-900"
      >
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white rounded-xl shadow-2xl p-8 animate__animated animate__fadeInUp"
        >
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-3xl font-bold mb-6 text-gray-900 text-center"
          >
            Sign in to MenuHub
          </motion.h1>

          {err && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-4 text-red-600 text-sm"
            >
              {err}
            </motion.div>
          )}

          {/* Email */}
          <label className="block mb-3">
            <span className="text-sm text-gray-700">Email</span>
            <input
              type="email"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          {/* Password with toggle */}
          <label className="block mb-6 relative">
            <span className="text-sm text-gray-700">Password</span>
            <input
              type={showPassword ? "text" : "password"}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </label>

          {/* Login button with icon */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-md flex items-center justify-center gap-2 transition"
          >
            <FiLogIn />
            {loading ? "Signing in..." : "Sign In"}
          </motion.button>

          {/* Links */}
          <div className="mt-6 flex justify-between text-sm text-gray-600">
            <Link to="/signup" className="hover:text-indigo-600">
              Create Account
            </Link>
            <Link to="/forgot-password" className="hover:text-indigo-600">
              Forgot Password?
            </Link>
          </div>
        </form>
      </motion.div>
    </div>
  );
}