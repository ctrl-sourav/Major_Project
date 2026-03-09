import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { Shield, Search, ArrowRight, Activity, Code, Server, CheckCircle2 } from "lucide-react";

export default function Landing() {
  const { role } = useAuth();
  
  const partnerLink = role ? `/${role.toLowerCase()}` : "/login";
  const partnerText = role ? "Dashboard" : "Partner Portal";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden font-sans">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 dark:bg-blue-600/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 dark:bg-indigo-600/20 rounded-full blur-[120px]" />
        <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] bg-purple-500/10 dark:bg-purple-600/10 rounded-full blur-[80px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 w-full bg-white/70 dark:bg-gray-900/70 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 sticky top-0">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/30">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-white text-xl tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
                SupplyChain XR
              </h1>
              <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                Powered by Blockchain
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/verify"
              className="hidden sm:flex items-center gap-2 px-4 py-2 font-medium text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Search className="w-4 h-4" />
              Verify Product
            </Link>
            <Link
              to={partnerLink}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-white bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              {partnerText}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-24 sm:pt-32 sm:pb-32 lg:pt-36 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800/50 text-sm font-semibold text-blue-700 dark:text-blue-400 mb-8"
          >
            <Activity className="w-4 h-4" />
            <span>Immutable & Transparent Ledger</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-4xl text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white"
          >
            Trust What You <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              Consume & Distribute
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-8 max-w-2xl text-lg sm:text-xl text-gray-600 dark:text-gray-400 leading-relaxed"
          >
            A decentralized, cryptographically secure supply chain platform. We ensure every step from farm to table is verified, traceable, and tamper-proof.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
          >
            <Link
              to="/verify"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/30 hover:-translate-y-1"
            >
              <Search className="w-5 h-5" />
              Start Verification
            </Link>
            <Link
              to={partnerLink}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all hover:-translate-y-1 shadow-sm"
            >
              <Shield className="w-5 h-5" />
              Supply Chain Portal
            </Link>
          </motion.div>
        </div>

        {/* Features/Journey Section */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 border-t border-gray-200 dark:border-gray-800/50 relative">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">How It Works</h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Cryptographically guaranteed journey from origin to retail.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connection Line */}
            <div className="hidden md:block absolute top-[60px] left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-blue-300 via-indigo-300 to-purple-300 dark:from-blue-800 dark:via-indigo-800 dark:to-purple-800 z-0 opacity-50" />

            {[
              {
                title: "1. Origin Registration",
                desc: "Farmers register batches with digital signatures via RSA keys, forming the genesis block of the item.",
                icon: Server,
                color: "text-emerald-600",
                bg: "bg-emerald-100 dark:bg-emerald-900/30",
                border: "border-emerald-200 dark:border-emerald-800"
              },
              {
                title: "2. Cryptographic Transit",
                desc: "Distributors update transport logs. Each update creates a new hash linked to the previous state.",
                icon: Code,
                color: "text-blue-600",
                bg: "bg-blue-100 dark:bg-blue-900/30",
                border: "border-blue-200 dark:border-blue-800"
              },
              {
                title: "3. Consumer Verification",
                desc: "Retailers set the final price, and consumers scan the QR code to verify the entire unbroken chain.",
                icon: CheckCircle2,
                color: "text-purple-600",
                bg: "bg-purple-100 dark:bg-purple-900/30",
                border: "border-purple-200 dark:border-purple-800"
              }
            ].map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className={`relative z-10 flex flex-col items-center text-center p-8 rounded-3xl bg-white dark:bg-gray-900 border ${step.border} shadow-xl shadow-gray-200/20 dark:shadow-none hover:-translate-y-2 transition-transform duration-300`}
              >
                <div className={`w-16 h-16 rounded-2xl ${step.bg} flex items-center justify-center mb-6`}>
                  <step.icon className={`w-8 h-8 ${step.color}`} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 mt-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              SupplyChain XR © {new Date().getFullYear()}
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-500 text-center md:text-right">
            Final Year Project • Blockchain Verification System
          </p>
        </div>
      </footer>
    </div>
  );
}
