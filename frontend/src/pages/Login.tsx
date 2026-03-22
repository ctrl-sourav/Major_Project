import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Leaf,
  Truck,
  Store,
  Shield,
  Copy,
  Check,
  Eye,
  EyeOff,
  Lock,
  User,
  Loader2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/useAuth";
import type { LoginResponse, RegisterResponse, Role } from "../types";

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
    selectedBorder: "border-emerald-500 ring-emerald-500/25 shadow-lg shadow-emerald-500/10",
  },
  {
    role: "DISTRIBUTOR",
    label: "Distributor",
    description: "Log transport",
    icon: Truck,
    color: "text-blue-600 dark:text-blue-400",
    selectedBorder: "border-blue-500 ring-blue-500/25 shadow-lg shadow-blue-500/10",
  },
  {
    role: "RETAILER",
    label: "Retailer",
    description: "Set pricing",
    icon: Store,
    color: "text-purple-600 dark:text-purple-400",
    selectedBorder: "border-purple-500 ring-purple-500/25 shadow-lg shadow-purple-500/10",
  },
  {
    role: "ADMIN",
    label: "Admin",
    description: "View audit logs",
    icon: Shield,
    color: "text-amber-600 dark:text-amber-400",
    selectedBorder: "border-amber-500 ring-amber-500/25 shadow-lg shadow-amber-500/10",
  },
];

const routeMap: Record<Role, string> = {
  FARMER: "/farmer",
  DISTRIBUTOR: "/distributor",
  RETAILER: "/retailer",
  ADMIN: "/admin",
};

export default function Login({ defaultMode = "login" }: { defaultMode?: "login" | "register" }) {
  const { setRole, setUserId, setToken, setPrivateKey } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [userIdInput, setUserIdInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [tab, setTab] = useState<"login" | "register">(defaultMode);
  const [loading, setLoading] = useState(false);
  const [keys, setKeys] = useState<{ publicKey: string; privateKey: string } | null>(null);
  const [copied, setCopied] = useState<"public" | "private" | null>(null);
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isUserIdValid = userIdInput.length === 0 || userIdInput.length >= 4;

  const handleLogin = async () => {
    if (!userIdInput.trim() || !passwordInput.trim()) {
      toast.error("Please enter both User ID and Password");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post<LoginResponse>("/users/login", {
        userId: userIdInput.trim(),
        password: passwordInput,
      });

      const { token, user } = response.data;
      setToken(token);
      setRole(user.role);
      setUserId(user.userId);
      toast.success(`Welcome back, ${user.role}!`);
      navigate(routeMap[user.role]);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!userIdInput.trim() || !passwordInput.trim()) {
      toast.error("Please enter a User ID and Password");
      return;
    }
    if (!isUserIdValid) {
      toast.error("User ID must be at least 4 characters");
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
        password: passwordInput,
        role: selectedRole,
      });

      const { token, user, publicKey, privateKey } = response.data;
      setToken(token);
      setRole(user.role);
      setUserId(user.userId);
      setPrivateKey(privateKey, user.userId);
      setKeys({ publicKey, privateKey });

      toast.success("Registration successful. Your private key has been saved in this browser for reuse.");
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, type: "public" | "private") => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    toast.success(`${type === "public" ? "Public" : "Private"} key copied!`);
    setTimeout(() => setCopied(null), 2000);
  };

  const proceedAfterRegister = () => {
    if (!selectedRole) {
      return;
    }

    navigate(routeMap[selectedRole]);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-[100px]" />
      </div>

      <Link
        to="/"
        className="absolute top-6 left-6 sm:top-8 sm:left-8 z-20 inline-flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Home
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-[520px] pt-12 sm:pt-0"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-blue-600/30"
          >
            <Shield className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">AgriTrace</h1>
          <p className="text-gray-400/80 mt-2 font-medium">Blockchain-powered verification</p>
        </div>

        <div className="backdrop-blur-2xl bg-white/[0.92] dark:bg-gray-900/40 rounded-3xl shadow-2xl border border-white/40 dark:border-gray-700/50 overflow-hidden relative">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/50 dark:via-gray-500/30 to-transparent" />

          <div className="flex bg-gray-200/50 dark:bg-black/40 p-1.5 m-8 mt-6 rounded-xl">
            <button
              onClick={() => {
                setTab("login");
                setKeys(null);
                setPasswordInput("");
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
                tab === "login"
                  ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setTab("register");
                setKeys(null);
                setPasswordInput("");
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
                tab === "register"
                  ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              Register
            </button>
          </div>

          <div className="px-8 pb-8">
            <AnimatePresence mode="wait">
              <motion.div
                key="inputs"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-5 mb-8"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    User ID
                  </label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                      type="text"
                      value={userIdInput}
                      onChange={(e) => setUserIdInput(e.target.value)}
                      placeholder="Enter your user ID"
                      className={`w-full pl-11 pr-4 py-3.5 rounded-xl border ${
                        !isUserIdValid
                          ? "border-red-500 focus:ring-red-500/20"
                          : "border-gray-200 dark:border-gray-700/50 focus:ring-blue-500/20"
                      } bg-white/50 dark:bg-black/20 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-4 focus:border-blue-500 dark:focus:border-blue-500 outline-none transition-all duration-200`}
                    />
                  </div>
                  {!isUserIdValid && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-xs font-medium mt-1.5 ml-1"
                    >
                      User ID must be at least 4 characters
                    </motion.p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter your secure password"
                      className="w-full pl-11 pr-11 py-3.5 rounded-xl border border-gray-200 dark:border-gray-700/50 bg-white/50 dark:bg-black/20 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-500 outline-none transition-all duration-200"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {tab === "register" && !keys && (
                <motion.div
                  key="role-selection"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-8 overflow-hidden"
                >
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Identity Role
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {roleOptions.map((option, index) => (
                      <motion.button
                        key={option.role}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + index * 0.05 }}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedRole(option.role)}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                          selectedRole === option.role
                            ? `${option.selectedBorder} ring-4 bg-white dark:bg-gray-800`
                            : "border-gray-200 dark:border-gray-700/50 bg-white/50 dark:bg-black/20 hover:border-gray-300 dark:hover:border-gray-600"
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                            selectedRole === option.role
                              ? "bg-blue-50 dark:bg-blue-900/30"
                              : "bg-gray-100 dark:bg-gray-800"
                          }`}
                        >
                          <option.icon className={`w-5 h-5 ${option.color}`} strokeWidth={2.5} />
                        </div>
                        <div>
                          <p className="font-bold text-sm text-gray-900 dark:text-white">
                            {option.label}
                          </p>
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5">
                            {option.description}
                          </p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!keys && (
              <button
                onClick={tab === "login" ? handleLogin : handleRegister}
                disabled={
                  loading ||
                  !userIdInput.trim() ||
                  !passwordInput.trim() ||
                  (tab === "register" && !selectedRole) ||
                  !isUserIdValid
                }
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold tracking-wide transition-all shadow-lg shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {tab === "login" ? "Authenticating..." : "Generating Keys..."}
                  </>
                ) : tab === "login" ? (
                  "Sign In Securely"
                ) : (
                  "Register & Generate Keys"
                )}
              </button>
            )}

            <AnimatePresence>
              {keys && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl">
                    <p className="text-sm font-semibold text-amber-800 dark:text-amber-300 leading-relaxed">
                      Save your private key securely. It is required when you sign ledger updates, and this app also stores it in your browser for reuse.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Public Key
                      </span>
                      <button
                        onClick={() => copyToClipboard(keys.publicKey, "public")}
                        className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 font-bold"
                      >
                        {copied === "public" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied === "public" ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <pre className="p-3 bg-gray-100/80 dark:bg-black/40 rounded-xl text-xs text-gray-700 dark:text-gray-300 overflow-x-auto max-h-24 overflow-y-auto font-mono border border-gray-200 dark:border-gray-800/50 custom-scrollbar">
                      {keys.publicKey}
                    </pre>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Private Key
                      </span>
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => setShowPrivateKey(!showPrivateKey)}
                          className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 font-bold"
                        >
                          {showPrivateKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {showPrivateKey ? "Hide" : "Reveal"}
                        </button>
                        <button
                          onClick={() => copyToClipboard(keys.privateKey, "private")}
                          className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 font-bold"
                        >
                          {copied === "private" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copied === "private" ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </div>
                    <pre className="p-3 bg-gray-100/80 dark:bg-black/40 rounded-xl text-xs text-gray-700 dark:text-gray-300 overflow-x-auto max-h-24 overflow-y-auto font-mono select-all border border-gray-200 dark:border-gray-800/50 custom-scrollbar">
                      {showPrivateKey ? keys.privateKey : "••••••••••••••••••••••••••••••••••••••••••••"}
                    </pre>
                  </div>

                  <button
                    onClick={proceedAfterRegister}
                    className="w-full py-4 mt-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
                  >
                    Continue to Dashboard
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p className="text-center text-gray-500/80 dark:text-gray-500 text-sm mt-8 font-medium">
          AgriTrace - High Integrity Ledger
        </p>
      </motion.div>
    </div>
  );
}
