import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import type { Role, RegisterResponse } from "../types";
import { Link } from "react-router-dom";
import { Leaf, Truck, Store, Shield, Copy, Check, Eye, EyeOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface RoleOption {
  role: Role;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
  selectedBorder: string;
}

const roleOptions: RoleOption[] = [
  {
    role: "FARMER",
    label: "Farmer",
    description: "Register products",
    icon: Leaf,
    color: "text-emerald-600 dark:text-emerald-400",
    selectedBorder: "border-emerald-500 ring-emerald-500/20",
  },
  {
    role: "DISTRIBUTOR",
    label: "Distributor",
    description: "Log transport",
    icon: Truck,
    color: "text-blue-600 dark:text-blue-400",
    selectedBorder: "border-blue-500 ring-blue-500/20",
  },
  {
    role: "RETAILER",
    label: "Retailer",
    description: "Set pricing",
    icon: Store,
    color: "text-purple-600 dark:text-purple-400",
    selectedBorder: "border-purple-500 ring-purple-500/20",
  },
  {
    role: "ADMIN",
    label: "Admin",
    description: "View audit logs",
    icon: Shield,
    color: "text-amber-600 dark:text-amber-400",
    selectedBorder: "border-amber-500 ring-amber-500/20",
  },
];

const routeMap: Record<Role, string> = {
  FARMER: "/farmer",
  DISTRIBUTOR: "/distributor",
  RETAILER: "/retailer",
  ADMIN: "/admin",
};

export default function Login() {
  const { setRole, setUserId } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [userIdInput, setUserIdInput] = useState("");
  const [tab, setTab] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [keys, setKeys] = useState<{ publicKey: string; privateKey: string } | null>(null);
  const [copied, setCopied] = useState<"public" | "private" | null>(null);
  const [showPrivateKey, setShowPrivateKey] = useState(false);

  const handleLogin = () => {
    if (!selectedRole) {
      toast.error("Please select a role");
      return;
    }
    setRole(selectedRole);
    setUserId(userIdInput || null);
    navigate(routeMap[selectedRole]);
    toast.success(`Welcome, ${selectedRole.charAt(0) + selectedRole.slice(1).toLowerCase()}!`);
  };

  const handleRegister = async () => {
    if (!userIdInput.trim()) {
      toast.error("Please enter a User ID");
      return;
    }
    if (!selectedRole) {
      toast.error("Please select a role");
      return;
    }
    setLoading(true);
    try {
      const response = await api.post<RegisterResponse>("/users/register", {
        userId: userIdInput.trim(),
        role: selectedRole,
      });
      setKeys({
        publicKey: response.data.publicKey,
        privateKey: response.data.privateKey,
      });
      toast.success("Registration successful! Save your keys securely.");
    } catch {
      // handled by API interceptor
    }
    setLoading(false);
  };

  const copyToClipboard = async (text: string, type: "public" | "private") => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    toast.success(`${type === "public" ? "Public" : "Private"} key copied!`);
    setTimeout(() => setCopied(null), 2000);
  };

  const proceedAfterRegister = () => {
    if (!selectedRole) return;
    setRole(selectedRole);
    setUserId(userIdInput);
    navigate(routeMap[selectedRole]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-lg"
      >
        <Link
          to="/"
          className="absolute -top-12 left-0 inline-flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-600/30"
          >
            <Shield className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white">SupplyChain XR</h1>
          <p className="text-gray-400 mt-2">Blockchain-powered supply chain verification</p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          {/* Tab Toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1.5 m-6 mb-0 rounded-xl">
            <button
              onClick={() => {
                setTab("login");
                setKeys(null);
              }}
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                tab === "login"
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setTab("register");
                setKeys(null);
              }}
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                tab === "register"
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              Register
            </button>
          </div>

          <div className="p-6">
            {/* User ID (Register only) */}
            <AnimatePresence mode="wait">
              {tab === "register" && (
                <motion.div
                  key="userid-input"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-5 overflow-hidden"
                >
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    User ID
                  </label>
                  <input
                    type="text"
                    value={userIdInput}
                    onChange={(e) => setUserIdInput(e.target.value)}
                    placeholder="Enter a unique user ID"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Role Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Select Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                {roleOptions.map((option, i) => (
                  <motion.button
                    key={option.role}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.05 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedRole(option.role)}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                      selectedRole === option.role
                        ? `${option.selectedBorder} ring-4 bg-white dark:bg-gray-800`
                        : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        selectedRole === option.role
                          ? "bg-blue-50 dark:bg-blue-900/30"
                          : "bg-gray-100 dark:bg-gray-700"
                      }`}
                    >
                      <option.icon className={`w-5 h-5 ${option.color}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">
                        {option.label}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {option.description}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Action Button */}
            {tab === "login" ? (
              <button
                onClick={handleLogin}
                disabled={!selectedRole}
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/25"
              >
                Sign In
              </button>
            ) : (
              <button
                onClick={handleRegister}
                disabled={loading || !selectedRole || !userIdInput.trim()}
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/25"
              >
                {loading ? "Generating Keys..." : "Register & Generate Keys"}
              </button>
            )}

            {/* Keys Display */}
            <AnimatePresence>
              {keys && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 space-y-4 overflow-hidden"
                >
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                    <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                      Save your private key securely! It will not be shown again.
                    </p>
                  </div>

                  {/* Public Key */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Public Key
                      </span>
                      <button
                        onClick={() => copyToClipboard(keys.publicKey, "public")}
                        className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 font-medium"
                      >
                        {copied === "public" ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copied === "public" ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <pre className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs text-gray-700 dark:text-gray-300 overflow-x-auto max-h-20 overflow-y-auto font-mono">
                      {keys.publicKey}
                    </pre>
                  </div>

                  {/* Private Key */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Private Key
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setShowPrivateKey(!showPrivateKey)}
                          className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 font-medium"
                        >
                          {showPrivateKey ? (
                            <EyeOff className="w-3 h-3" />
                          ) : (
                            <Eye className="w-3 h-3" />
                          )}
                          {showPrivateKey ? "Hide" : "Reveal"}
                        </button>
                        <button
                          onClick={() => copyToClipboard(keys.privateKey, "private")}
                          className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 font-medium"
                        >
                          {copied === "private" ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          {copied === "private" ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </div>
                    <pre className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs text-gray-700 dark:text-gray-300 overflow-x-auto max-h-20 overflow-y-auto font-mono select-all">
                      {showPrivateKey
                        ? keys.privateKey
                        : "Click 'Reveal' to view your private key"}
                    </pre>
                  </div>

                  <button
                    onClick={proceedAfterRegister}
                    className="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/25"
                  >
                    Continue to Dashboard
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-sm mt-6">
          AgroChain Secure &mdash; Blockchain-verified supply chain transparency
        </p>
      </motion.div>
    </div>
  );
}
