import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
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
  Download,
  Map as MapIcon,
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix React-Leaflet icon issues
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const roleCoords: Record<string, [number, number]> = {
  FARMER: [30.9009, 75.8572],     // Ludhiana, Punjab
  DISTRIBUTOR: [28.7041, 77.1025], // Delhi
  RETAILER: [19.076, 72.8777],     // Mumbai
  ADMIN: [20.5937, 78.9629],       // Center
};

function getRoleColor(role: string): string {
  switch (role) {
    case "FARMER": return "border-l-emerald-500 bg-emerald-50 dark:bg-emerald-900/20";
    case "DISTRIBUTOR": return "border-l-blue-500 bg-blue-50 dark:bg-blue-900/20";
    case "RETAILER": return "border-l-purple-500 bg-purple-50 dark:bg-purple-900/20";
    default: return "border-l-gray-500 bg-gray-50 dark:bg-gray-900/20";
  }
}

function getRoleBadgeBg(role: string): string {
  switch (role) {
    case "FARMER": return "bg-emerald-600";
    case "DISTRIBUTOR": return "bg-blue-600";
    case "RETAILER": return "bg-purple-600";
    default: return "bg-gray-600";
  }
}

export default function ConsumerVerify() {
  const { productId: urlProductId } = useParams<{ productId?: string }>();
  const [productId, setProductId] = useState(urlProductId || "");
  const [data, setData] = useState<VerifyResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"manual" | "scan">("manual");
  const [scannerActive, setScannerActive] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  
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

  useEffect(() => {
    if (urlProductId) {
      verifyProduct(urlProductId);
    }
  }, [urlProductId, verifyProduct]);

  const downloadPDF = async () => {
    setGeneratingPDF(true);
    const element = document.getElementById("certificate-content");
    if (!element) {
      setGeneratingPDF(false);
      return;
    }

    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`AgriTrace_Certificate_${productId}.pdf`);
    } catch (err) {
      console.error("Failed to generate PDF", err);
    }
    setGeneratingPDF(false);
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
        () => {}
      );

      if (mountedRef.current) {
        setScannerActive(true);
      }
    } catch (err) {
      if (mountedRef.current) {
        const message = err instanceof Error ? err.message : "Camera access denied";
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

  // Map Setup
  const routePoints = data?.history?.map(h => roleCoords[h.ownerRole] || roleCoords["ADMIN"]) || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-white">AgriTrace</h1>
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

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Product Authentication Portal
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-xl mx-auto font-medium">
            Verify the authenticity and geographically trace the complete journey of your product.
          </p>
        </motion.div>

        <div className="flex justify-center mb-8">
          <div className="flex bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-1.5 shadow-sm">
            <button
              onClick={() => { setMode("manual"); setData(null); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === "manual" ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <Search className="w-4 h-4" /> Enter Product ID
            </button>
            <button
              onClick={() => { setMode("scan"); setData(null); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === "scan" ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <QrCode className="w-4 h-4" /> Scan QR Code
            </button>
          </div>
        </div>

        <div className={mode === "manual" && !data ? "block mb-8" : "hidden"}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6 max-w-2xl mx-auto">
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
                className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-600/25 shrink-0"
              >
                {loading ? "Verifying..." : "Verify"}
              </button>
            </div>
          </div>
        </div>

        <div className={mode === "scan" && !data ? "block mb-8" : "hidden"}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6 max-w-md mx-auto">
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                {scannerActive ? (
                  <><Camera className="w-4 h-4 text-emerald-500" /> Camera active — point at QR</>
                ) : scanError ? (
                  <><CameraOff className="w-4 h-4 text-red-500" /> {scanError}</>
                ) : (
                  <><Camera className="w-4 h-4 animate-pulse" /> Initializing camera...</>
                )}
              </div>
            </div>
            <div id="qr-reader" className="w-full overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800" />
            {scanError && (
              <div className="text-center mt-4">
                <button
                  onClick={startScanner}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-blue-700 transition-colors"
                >
                  Retry Camera
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-6">
            <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse"></div>
            <div className="h-96 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse"></div>
          </div>
        )}

        <AnimatePresence>
          {data && !loading && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
              
              {/* Toolbar */}
              {data.verified && (
                 <div className="flex justify-end">
                   <button
                     onClick={downloadPDF}
                     disabled={generatingPDF}
                     className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 hover:bg-black dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-bold text-sm rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 disabled:opacity-50"
                   >
                     <Download className="w-4 h-4" />
                     {generatingPDF ? "Generating PDF..." : "Download Audit Certificate"}
                   </button>
                 </div>
              )}

              <div id="certificate-content" className="space-y-6 bg-gray-50 dark:bg-gray-950 p-4 sm:p-2 rounded-2xl">
                {/* Result Badge */}
                <div
                  className={`rounded-2xl p-6 border-2 shadow-sm ${
                    data.verified
                      ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10"
                      : "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {data.verified ? (
                        <CheckCircle className="w-12 h-12 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-12 h-12 text-red-600 shrink-0" />
                      )}
                      <div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                          {data.verified ? "100% AUTHENTIC" : "TAMPER ALERT DETECTED"}
                        </h3>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-1">
                          {data.reason}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {data.history && data.history.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
                    
                    {/* Timeline Data */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 tracking-tight flex items-center gap-2">
                        <Shield className="w-5 h-5 text-blue-500" />
                        Cryptographic Audit Trail
                      </h3>
                      <div className="space-y-5">
                        {data.history.map((entry: LedgerEntry, index: number) => (
                          <div key={entry._id || index}>
                            <div className={`p-4 rounded-xl border border-gray-100 dark:border-gray-800 ${getRoleColor(entry.ownerRole)} shadow-sm relative overflow-hidden`}>
                              
                              <div className="flex items-center gap-3 mb-3">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold ${getRoleBadgeBg(entry.ownerRole)} shadow-md`}>
                                  {index + 1}
                                </div>
                                <div>
                                  <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                                    {entry.ownerRole}
                                  </h4>
                                  <p className="text-xs font-medium text-gray-500">
                                    {new Date(entry.timestamp).toLocaleString()}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="space-y-1 ml-11">
                                {entry.origin && (
                                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Origin: {entry.origin}</p>
                                )}
                                {entry.currentPrice ? (
                                  <p className="text-sm font-bold text-purple-600 dark:text-purple-400">Retail Price: &#8377;{entry.currentPrice}</p>
                                ) : null}
                                <div className="mt-2 bg-white/50 dark:bg-black/20 p-2 rounded-lg border border-gray-200 dark:border-gray-700">
                                  <p className="text-[10px] uppercase font-bold text-gray-500 mb-0.5">SHA-256 Block Hash</p>
                                  <p className="text-[11px] font-mono text-gray-700 dark:text-gray-300 break-all leading-tight tracking-tighter">
                                    {entry.currentHash}
                                  </p>
                                </div>
                              </div>
                            </div>
                            {index < data.history!.length - 1 && (
                              <div className="flex justify-center -my-2 relative z-10">
                                <div className="bg-white dark:bg-gray-900 p-1 rounded-full border border-gray-200 dark:border-gray-800 shadow-sm">
                                  <ArrowDown className="w-4 h-4 text-gray-400" />
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Geographical Map Component */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden h-full min-h-[400px] flex flex-col">
                       <div className="p-5 border-b border-gray-200 dark:border-gray-800 shrink-0">
                         <h3 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                           <MapIcon className="w-5 h-5 text-emerald-500" />
                           Supply Chain Route Map
                         </h3>
                       </div>
                       <div className="flex-1 w-full bg-gray-100 dark:bg-gray-800 relative z-0">
                         {routePoints.length > 0 && (
                           <MapContainer 
                             center={routePoints[0]} 
                             zoom={4.5} 
                             scrollWheelZoom={false} 
                             className="w-full h-full min-h-[400px]"
                           >
                             <TileLayer
                               attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                               url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                             />
                             {data.history.map((entry, idx) => {
                               const pos = roleCoords[entry.ownerRole] || roleCoords["ADMIN"];
                               return (
                                 <Marker position={pos} key={`marker-${idx}`}>
                                   <Popup>
                                     <div className="text-center font-sans tracking-tight">
                                       <strong>{entry.ownerRole}</strong>
                                       {entry.origin && <p className="text-xs text-gray-600 mt-1">{entry.origin}</p>}
                                       <p className="text-xs text-gray-500 mt-1">{new Date(entry.timestamp).toLocaleDateString()}</p>
                                     </div>
                                   </Popup>
                                 </Marker>
                               );
                             })}
                             {routePoints.length > 1 && (
                               <Polyline 
                                 positions={routePoints} 
                                 pathOptions={{ color: '#3b82f6', weight: 3, dashArray: '5, 10' }} 
                               />
                             )}
                           </MapContainer>
                         )}
                       </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
