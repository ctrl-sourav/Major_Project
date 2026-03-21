import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { Shield, Search, ArrowRight, Activity, Leaf, Truck, Store, QrCode } from "lucide-react";
import { useRef } from "react";

export default function Landing() {
  const { role } = useAuth();
  
  const partnerLink = role ? `/${role.toLowerCase()}` : "/login";
  const partnerText = role ? "Dashboard" : "Partner Portal";

  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 80%", "end 50%"],
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const lineWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const journeySteps = [
    {
      role: "Farmer",
      title: "Origin Registration",
      desc: "Farmers mint digital product twins using RSA signatures, forming the immutable genesis block.",
      icon: Leaf,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20"
    },
    {
      role: "Distributor",
      title: "Cryptographic Transit",
      desc: "Logistics events are hashed and chained sequentially, proving physical custody handover.",
      icon: Truck,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20"
    },
    {
      role: "Retailer",
      title: "Retail Availability",
      desc: "Pricing and final destination are securely recorded before the physical item is shelved.",
      icon: Store,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20"
    },
    {
      role: "Consumer",
      title: "End-to-End Verification",
      desc: "Instant QR scan cryptographically verifies the entire journey from farm to shelf.",
      icon: QrCode,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0A0A0A] overflow-hidden font-sans selection:bg-blue-500/30">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 dark:bg-blue-600/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/10 dark:bg-emerald-600/15 rounded-full blur-[120px]" />
        <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] bg-purple-500/10 dark:bg-purple-600/10 rounded-full blur-[80px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 w-full bg-white/70 dark:bg-black/40 backdrop-blur-xl border-b border-gray-200 dark:border-white/5 sticky top-0">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/25">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-gray-900 dark:text-white text-xl tracking-tight leading-none">
                AgriTrace
              </h1>
              <span className="text-[11px] font-bold tracking-wider uppercase text-blue-600 dark:text-blue-400">
                Blockchain Powered
              </span>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <Link
              to="/verify"
              className="hidden sm:flex items-center gap-2 px-4 py-2 font-semibold text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-white transition-colors"
            >
              <Search className="w-4 h-4" />
              Verify Product
            </Link>
            <Link
              to={partnerLink}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-gray-900 border border-transparent dark:bg-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50/80 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-400 mb-8 backdrop-blur-sm"
          >
            <Activity className="w-4 h-4" />
            <span>Immutable & Transparent Ledger</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-4xl text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-tight"
          >
            Trust What You <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-blue-600 dark:from-emerald-400 dark:to-blue-500 break-words line-clamp-2">
              Consume & Distribute
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 max-w-2xl text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 font-medium leading-relaxed px-2"
          >
            A decentralized, cryptographically secure AgriTrace platform. We ensure every step from farm to table is verified, traceable, and tamper-proof.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 w-full px-4"
          >
            <Link
              to="/verify"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all shadow-xl shadow-blue-500/25 hover:-translate-y-1"
            >
              <Search className="w-5 h-5" />
              Start Verification
            </Link>
            <Link
              to={partnerLink}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl font-bold text-gray-700 dark:text-gray-200 bg-white dark:bg-black/50 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 transition-all hover:-translate-y-1 shadow-sm backdrop-blur-sm"
            >
              <Shield className="w-5 h-5" />
              AgriTrace Portal
            </Link>
          </motion.div>
        </div>

        {/* Feature Timeline Section */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-24 sm:py-32 relative" ref={timelineRef}>
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Supply Chain Timeline</h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 font-medium">Visualizing the cryptographically guaranteed journey.</p>
          </div>

          <div className="relative max-w-5xl mx-auto">
            {/* Desktop Horizontal Line */}
            <div className="hidden lg:block absolute top-1/2 left-[10%] right-[10%] h-1 bg-gray-200 dark:bg-gray-800 -translate-y-1/2 rounded-full overflow-hidden">
              <motion.div className="h-full bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-500" style={{ width: lineWidth }} />
            </div>

            {/* Mobile Vertical Line */}
            <div className="block lg:hidden absolute top-[10%] bottom-[10%] left-[28px] w-1 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <motion.div className="w-full bg-gradient-to-b from-emerald-500 via-blue-500 to-purple-500" style={{ height: lineHeight }} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 lg:gap-6 relative z-10">
              {journeySteps.map((step, i) => (
                <motion.div
                  key={step.role}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ delay: i * 0.2, type: "spring", stiffness: 100 }}
                  className="relative flex flex-row lg:flex-col items-start lg:items-center gap-6 lg:gap-8 group"
                >
                  <div className={`w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-2xl ${step.bg} border ${step.border} backdrop-blur-xl flex items-center justify-center shadow-xl transition-transform duration-300 group-hover:scale-110 z-10 bg-white/80 dark:bg-[#0A0A0A]/80`}>
                    <step.icon className={`w-6 h-6 sm:w-8 sm:h-8 ${step.color}`} strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1 lg:text-center pt-2 lg:pt-0">
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${step.color} mb-2 block`}>
                      {step.role}
                    </span>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      {step.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-200 dark:border-white/5 bg-white/50 dark:bg-black/20 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-bold text-gray-500 dark:text-gray-400">
              AgriTrace © {new Date().getFullYear()}
            </span>
          </div>
          <p className="text-sm font-medium text-gray-500 text-center md:text-right">
            Final Year Project • Blockchain Verification System
          </p>
        </div>
      </footer>
    </div>
  );
}
