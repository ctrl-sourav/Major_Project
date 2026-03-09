import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Html5Qrcode } from "html5-qrcode";
import api from "../services/api";
import type { VerifyResponse, LedgerEntry } from "../types";
import {
  Shield,
  Search,
  QrCode,
  CheckCircle,
  XCircle,
  ArrowDown,
  Home,
  Camera,
  CameraOff,
} from "lucide-react";

function getRoleColor(role: string): string {
  switch (role) {
    case "FARMER":
      return "border-l-emerald-500 bg-emerald-50 dark:bg-emerald-900/20";
    case "DISTRIBUTOR":
      return "border-l-blue-500 bg-blue-50 dark:bg-blue-900/20";
    case "RETAILER":
      return "border-l-purple-500 bg-purple-50 dark:bg-purple-900/20";
    default:
      return "border-l-gray-500 bg-gray-50 dark:bg-gray-900/20";
  }
}

function getRoleBadgeBg(role: string): string {
  switch (role) {
    case "FARMER":
      return "bg-emerald-600";
    case "DISTRIBUTOR":
      return "bg-blue-600";
    case "RETAILER":
      return "bg-purple-600";
    default:
      return "bg-gray-600";
  }
}

export default function ConsumerVerify() {
  const [productId, setProductId] = useState("");
  const [data, setData] = useState<VerifyResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"manual" | "scan">("manual");
  const [scannerActive, setScannerActive] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const mountedRef = useRef(true);

  const verifyProduct = useCallback(async (id: string) => {
    setLoading(true);
    setData(null);
    try {
      const response = await api.get<VerifyResponse>(`/verify/${id}`);
      setData(response.data);
    } catch {
      // handled by API interceptor
    }
    setLoading(false);
  }, []);

  const handleVerify = () => {
    if (!productId.trim()) return;
    verifyProduct(productId.trim());
  };

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === 2) {
          await scannerRef.current.stop();
        }
      } catch {
        // scanner may already be stopped
      }
      scannerRef.current = null;
    }
    setScannerActive(false);
  }, []);

  const startScanner = useCallback(async () => {
    setScanError(null);

    const readerEl = document.getElementById("qr-reader");
    if (!readerEl) return;
    readerEl.innerHTML = "";

    await stopScanner();

    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          const parts = decodedText.split(":");
          const scannedId = parts.length > 1 ? parts[1] : decodedText;

          scanner.stop().then(() => {
            scannerRef.current = null;
            if (mountedRef.current) {
              setProductId(scannedId);
              setScannerActive(false);
              setMode("manual");
              verifyProduct(scannedId);
            }
          });
        },
        () => {
          // per-frame scan miss — silent
        }
      );

      if (mountedRef.current) {
        setScannerActive(true);
      }
    } catch (err) {
      if (mountedRef.current) {
        const message = err instanceof Error ? err.message : "Camera access denied or unavailable";
        setScanError(message);
        setScannerActive(false);
      }
    }
  }, [stopScanner, verifyProduct]);

  useEffect(() => {
    mountedRef.current = true;
    if (mode === "scan") {
      const timer = setTimeout(() => {
        if (mountedRef.current) startScanner();
      }, 300);
      return () => {
        clearTimeout(timer);
        mountedRef.current = false;
        stopScanner();
      };
    }
    return () => {
      mountedRef.current = false;
      stopScanner();
    };
  }, [mode, startScanner, stopScanner]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-white">SupplyChain XR</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Product Verification</p>
            </div>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-gray-800 rounded-lg transition-colors"
          >
            <Home className="w-4 h-4" />
            Home
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Product Authentication Portal
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-xl mx-auto">
            Verify the authenticity and trace the complete supply chain journey of any product
          </p>
        </motion.div>

        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
          <div className="flex bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-1.5 shadow-sm">
            <button
              onClick={() => setMode("manual")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                mode === "manual"
                  ? "bg-blue-600 text-white shadow"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
              }`}
            >
              <Search className="w-4 h-4" />
              Enter Product ID
            </button>
            <button
              onClick={() => setMode("scan")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                mode === "scan"
                  ? "bg-blue-600 text-white shadow"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
              }`}
            >
              <QrCode className="w-4 h-4" />
              Scan QR Code
            </button>
          </div>
        </div>

        {/* Manual Input */}
        <div className={mode === "manual" ? "block mb-8" : "hidden"}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                placeholder="Enter Product ID (e.g., PROD-001)"
                className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
              <button
                onClick={handleVerify}
                disabled={loading || !productId.trim()}
                className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/25 shrink-0"
              >
                {loading ? "Verifying..." : "Verify"}
              </button>
            </div>
          </div>
        </div>

        {/* QR Scanner */}
        <div className={mode === "scan" ? "block mb-8" : "hidden"}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                {scannerActive ? (
                  <>
                    <Camera className="w-4 h-4 text-emerald-500" />
                    Camera active — point at a product QR code
                  </>
                ) : scanError ? (
                  <>
                    <CameraOff className="w-4 h-4 text-red-500" />
                    {scanError}
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4 animate-pulse" />
                    Initializing camera...
                  </>
                )}
              </div>
            </div>
            <div
              id="qr-reader"
              className="max-w-sm mx-auto overflow-hidden rounded-xl"
            />
            {scanError && (
              <div className="text-center mt-4">
                <button
                  onClick={startScanner}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Retry Camera
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Verification Result */}
        <AnimatePresence>
          {data && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Status Badge */}
              <div
                className={`rounded-2xl p-6 border-2 ${
                  data.verified
                    ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20"
                    : "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20"
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {data.verified ? (
                      <CheckCircle className="w-10 h-10 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-10 h-10 text-red-600 shrink-0" />
                    )}
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {data.verified ? "AUTHENTIC PRODUCT" : "TAMPERED PRODUCT"}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                        {data.reason}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-5 py-2 rounded-full text-sm font-bold text-white shrink-0 ${
                      data.verified ? "bg-emerald-600" : "bg-red-600"
                    }`}
                  >
                    {data.verified ? "VERIFIED" : "FAILED"}
                  </span>
                </div>
              </div>

              {/* Supply Chain Timeline */}
              {data.history && data.history.length > 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
                    Supply Chain Journey
                  </h3>

                  <div className="space-y-4">
                    {data.history.map((entry: LedgerEntry, index: number) => (
                      <motion.div
                        key={entry._id || index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.15 }}
                      >
                        <div
                          className={`flex gap-4 p-5 rounded-xl border-l-4 ${getRoleColor(entry.ownerRole)}`}
                        >
                          <div className="flex-shrink-0">
                            <div
                              className={`w-11 h-11 rounded-full flex items-center justify-center text-white text-sm font-bold ${getRoleBadgeBg(entry.ownerRole)}`}
                            >
                              {index + 1}
                            </div>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                              <h4 className="font-bold text-gray-900 dark:text-white">
                                {entry.ownerRole}
                              </h4>
                              {entry.timestamp && (
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {new Date(entry.timestamp).toLocaleString()}
                                </span>
                              )}
                            </div>

                            {entry.productName && (
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                                Product:{" "}
                                <span className="font-medium">{entry.productName}</span>
                                {entry.origin && (
                                  <>
                                    {" "}
                                    from{" "}
                                    <span className="font-medium">{entry.origin}</span>
                                  </>
                                )}
                              </p>
                            )}

                            {entry.basePrice != null && entry.basePrice > 0 && (
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                                Base Price:{" "}
                                <span className="font-medium">
                                  &#8377;{entry.basePrice}
                                </span>
                              </p>
                            )}

                            {entry.currentPrice != null && entry.currentPrice > 0 && (
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                                Retail Price:{" "}
                                <span className="font-medium">
                                  &#8377;{entry.currentPrice}
                                </span>
                              </p>
                            )}

                            <div className="mt-3 space-y-1.5">
                              <div>
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                  Current Hash
                                </span>
                                <p className="text-xs font-mono text-gray-600 dark:text-gray-400 break-all">
                                  {entry.currentHash}
                                </p>
                              </div>
                              <div>
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                  Previous Hash
                                </span>
                                <p className="text-xs font-mono text-gray-600 dark:text-gray-400 break-all">
                                  {entry.previousHash}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {index < data.history.length - 1 && (
                          <div className="flex justify-center py-2">
                            <ArrowDown className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
