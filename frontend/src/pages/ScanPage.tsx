import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, Home, Shield } from "lucide-react";

export default function ScanPage() {
  const [scannerActive, setScannerActive] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const mountedRef = useRef(true);
  const navigate = useNavigate();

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
    const readerEl = document.getElementById("qr-reader-dedicated");
    if (!readerEl) return;
    readerEl.innerHTML = "";

    await stopScanner();

    try {
      const scanner = new Html5Qrcode("qr-reader-dedicated");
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
              setScannerActive(false);
              navigate(`/verify/${scannedId}`);
            }
          });
        },
        () => {}
      );

      if (mountedRef.current) {
        setScannerActive(true);
      }
    } catch (err) {
      if (mountedRef.current) {
        const message = err instanceof Error ? err.message : "Camera access denied. Please check permissions.";
        setScanError(message);
        setScannerActive(false);
      }
    }
  }, [stopScanner, navigate]);

  useEffect(() => {
    mountedRef.current = true;
    const timer = setTimeout(() => {
      if (mountedRef.current) startScanner();
    }, 500);

    return () => {
      clearTimeout(timer);
      mountedRef.current = false;
      stopScanner();
    };
  }, [startScanner, stopScanner]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-white">AgriTrace</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Secure Scanner</p>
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

      <main className="flex-1 flex flex-col items-center justify-center p-6 pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Scan Product QR Code
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto font-medium">
            Position the AgriTrace QR code within the frame to verify authenticity.
          </p>
        </motion.div>

        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xl p-6 w-full max-w-md">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-full">
              {scannerActive ? (
                <><Camera className="w-4 h-4 text-emerald-500" /> Camera active</>
              ) : scanError ? (
                <><CameraOff className="w-4 h-4 text-red-500" /> {scanError}</>
              ) : (
                <><Camera className="w-4 h-4 animate-pulse text-blue-500" /> Initializing...</>
              )}
            </div>
          </div>
          
          <div id="qr-reader-dedicated" className="w-full overflow-hidden rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-950 aspect-square flex items-center justify-center" />
          
          {scanError && (
            <div className="text-center mt-6">
              <button
                onClick={startScanner}
                className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/25 w-full"
              >
                Retry Camera Access
              </button>
            </div>
          )}
        </div>
        
        <div className="mt-8">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Having trouble scanning? <Link to="/verify" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">Enter ID manually</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
