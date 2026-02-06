import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiUserPlus } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setErr("Passwords do not match");
      return;
    }
    setLoading(true);
    setErr(null);
    setSuccess(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, "users", cred.user.uid), {
        email,
        role: "owner",
        tenantId: null,
        createdAt: new Date(),
      });

      // ✅ Success flow
      setSuccess("Account created successfully! Redirecting...");
      setLoading(false); // stop spinner immediately

      // redirect after 2s
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error: any) {
      setErr(error.message ?? "Signup failed");
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setLoading(true);
    setErr(null);
    setSuccess(null);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);

      await setDoc(doc(db, "users", cred.user.uid), {
        email: cred.user.email,
        role: "owner",
        tenantId: null,
        createdAt: new Date(),
      });

      setSuccess("Google signup successful! Redirecting...");
      setLoading(false);

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error: any) {
      setErr(error.message ?? "Google signup failed");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-r from-orange-500 via-red-600 to-pink-600 px-4">
      <motion.form
        onSubmit={handleSignup}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md bg-white rounded-xl shadow-2xl p-8"
      >
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-900">
          Create Owner Account
        </h1>

        {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}
        {success && <div className="mb-4 text-green-600 text-sm">{success}</div>}

        <label className="block mb-3">
          <span className="text-sm text-gray-700">Email</span>
          <input
            type="email"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="block mb-3">
          <span className="text-sm text-gray-700">Password</span>
          <input
            type="password"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        <label className="block mb-6">
          <span className="text-sm text-gray-700">Confirm Password</span>
          <input
            type="password"
            className="mt-1 w-full rounded-md border px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </label>

        {/* Signup button with spinner */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-md flex items-center justify-center gap-2 transition"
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
            <FiUserPlus />
          )}
          {loading ? "Creating..." : "Sign Up"}
        </motion.button>

        {/* Google signup */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={handleGoogleSignup}
          disabled={loading}
          className="w-full mt-4 bg-white border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-md flex items-center justify-center gap-2 transition hover:bg-gray-100"
        >
          <FcGoogle className="text-xl" />
          Sign Up with Google
        </motion.button>

        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <a href="/login" className="text-indigo-600 hover:underline">
            Sign in
          </a>
        </p>
      </motion.form>
    </div>
  );
}