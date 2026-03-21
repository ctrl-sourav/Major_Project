import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { VerifyResponse, LedgerEntry, UpdateResponse } from "../types";
import {
  Shield,
  CheckCircle,
  XCircle,
  ArrowDown,
  ArrowLeft,
  Truck,
  DollarSign,
  Map as MapIcon,
  Download
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";

const roleCoords: Record<string, [number, number]> = {
  FARMER: [30.9009, 75.8572],
  DISTRIBUTOR: [28.7041, 77.1025],
  RETAILER: [19.076, 72.8777],
  ADMIN: [20.5937, 78.9629],
};

function getRoleBadgeBg(role: string): string {
  switch (role) {
    case "FARMER": return "bg-emerald-600";
    case "DISTRIBUTOR": return "bg-blue-600";
    case "RETAILER": return "bg-purple-600";
    default: return "bg-gray-600";
  }
}

export default function ProductDetail() {
  const { id } = useParams();
  const { role } = useAuth();
  
  const [data, setData] = useState<VerifyResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingPDF, setGeneratingPDF] = useState(false);

  // Form states for roles
  const [privateKey, setPrivateKey] = useState("");
  const [transportInfo, setTransportInfo] = useState("");
  const [currentPrice, setCurrentPrice] = useState("");
  const [markSold, setMarkSold] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchProduct = async () => {
    try {
      const response = await api.get<VerifyResponse>(`/verify/${id}`);
      setData(response.data);
    } catch {
      toast.error("Product not found on ledger");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const handleDistributorUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post<UpdateResponse>("/distributor/update", {
        productId: id,
        transportInfo,
        privateKey,
      });
      toast.success("Chain extended! Transport recorded on ledger.");
      setTransportInfo("");
      setPrivateKey("");
      fetchProduct(); // refresh timeline
    } catch {
      toast.error("Failed to append to ledger.");
    }
    setSubmitting(false);
  };

  const handleRetailerUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post<UpdateResponse>("/retailer/update-price", {
        productId: id,
        currentPrice: Number(currentPrice),
        markSold,
        privateKey,
      });
      toast.success("Retail price locked and marked on ledger!");
      setCurrentPrice("");
      setPrivateKey("");
      fetchProduct(); // refresh timeline
    } catch {
      toast.error("Failed to append to ledger.");
    }
    setSubmitting(false);
  };

  const downloadPDF = async () => {
    setGeneratingPDF(true);
    const element = document.getElementById("certificate-content");
    if (!element) return;
    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`AgriTrace_${id}_Audit.pdf`);
    } catch (err) {
      console.error(err);
    }
    setGeneratingPDF(false);
  };

  const getDashboardPath = () => {
    if (role === "FARMER") return "/farmer/dashboard";
    if (role === "DISTRIBUTOR") return "/distributor/dashboard";
    if (role === "RETAILER") return "/retailer/dashboard";
    return "/";
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="h-12 w-48 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
        <div className="h-96 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4 opacity-50" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Product Not Found</h2>
        <Link to={getDashboardPath()} className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const routePoints = data.history?.map((h) => roleCoords[h.ownerRole] || roleCoords["ADMIN"]) || [];
  const latestEntry = data.history?.[data.history.length - 1];
  const isChainComplete = latestEntry?.ownerRole === "RETAILER" && latestEntry?.currentPrice;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to={getDashboardPath()}
            className="p-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white uppercase tracking-tight">
              {id}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Detailed Product Intelligence
            </p>
          </div>
        </div>
        {data.verified && (
          <button
            onClick={downloadPDF}
            disabled={generatingPDF}
            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-bold rounded-xl shadow-lg hover:opacity-90 disabled:opacity-50 transition"
          >
            <Download className="w-4 h-4" />
            {generatingPDF ? "Generating..." : "Download Certified PDF"}
          </button>
        )}
      </div>

      <div id="certificate-content" className="space-y-6 bg-gray-50 dark:bg-gray-950 p-2 rounded-3xl">
        <div
          className={`rounded-2xl p-6 border-2 shadow-sm ${
            data.verified
              ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10"
              : "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10"
          }`}
        >
          <div className="flex items-center gap-4">
            {data.verified ? (
              <CheckCircle className="w-10 h-10 text-emerald-600 shrink-0" />
            ) : (
              <XCircle className="w-10 h-10 text-red-600 shrink-0" />
            )}
            <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white">
                {data.verified ? "100% CRYPTOGRAPHICALLY AUTHENTIC" : "TAMPER ALERT DETECTED"}
              </h3>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-0.5">
                {data.reason}
              </p>
            </div>
          </div>
        </div>

        {data.history && data.history.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
            {/* Timeline */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2 tracking-tight">
                <Shield className="w-5 h-5 text-blue-500" /> Audit Trail
              </h3>
              <div className="space-y-4">
                {data.history.map((entry: LedgerEntry, index: number) => (
                  <div key={entry._id || index}>
                    <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm">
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
                        {entry.origin && <p className="text-sm">Origin: {entry.origin}</p>}
                        {entry.currentPrice ? <p className="text-sm font-bold text-purple-600">Retail Price: &#8377;{entry.currentPrice}</p> : null}
                        <div className="mt-2 bg-gray-50 dark:bg-gray-950 p-2 rounded max-w-full overflow-hidden">
                          <p className="text-[10px] uppercase font-bold text-gray-500 mb-0.5">SHA-256 Hash</p>
                          <p className="text-xs font-mono text-gray-700 dark:text-gray-400 truncate">{entry.currentHash}</p>
                        </div>
                      </div>
                    </div>
                    {index < data.history!.length - 1 && (
                      <div className="flex justify-center -my-2 relative z-10">
                        <ArrowDown className="w-4 h-4 text-gray-400 bg-white dark:bg-gray-900 rounded-full" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Geo Map */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
              <div className="p-5 border-b border-gray-200 dark:border-gray-800">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                  <MapIcon className="w-5 h-5 text-emerald-500" /> Route Overview
                </h3>
              </div>
              <div className="flex-1 w-full bg-gray-100 dark:bg-gray-800 relative z-0 min-h-[350px]">
                {routePoints.length > 0 && (
                  <MapContainer center={routePoints[routePoints.length - 1]} zoom={5} scrollWheelZoom={false} className="w-full h-full absolute inset-0">
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {data.history.map((entry, idx) => (
                      <Marker position={roleCoords[entry.ownerRole] || roleCoords["ADMIN"]} key={`marker-${idx}`}>
                        <Popup><strong>{entry.ownerRole}</strong></Popup>
                      </Marker>
                    ))}
                    {routePoints.length > 1 && (
                      <Polyline positions={routePoints} pathOptions={{ color: '#3b82f6', weight: 4 }} />
                    )}
                  </MapContainer>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Forms based on Role */}
      <AnimatePresence>
        {role === "DISTRIBUTOR" && !isChainComplete && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-900 rounded-2xl border border-blue-200 dark:border-blue-900 shadow-lg overflow-hidden mt-8">
            <div className="p-6 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800">
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 flex items-center gap-2"><Truck className="w-5 h-5"/> Extend Supply Chain</h3>
            </div>
            <form onSubmit={handleDistributorUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Transport & Location Details</label>
                <textarea
                  value={transportInfo}
                  onChange={(e) => setTransportInfo(e.target.value)}
                  required rows={2}
                  placeholder="e.g., Arrived at Mumbai central storage facility..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Private Key Signature</label>
                <textarea
                  value={privateKey}
                  onChange={(e) => setPrivateKey(e.target.value)}
                  required rows={2}
                  placeholder="Paste PEM format..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 font-mono text-xs text-gray-900 dark:text-white"
                />
              </div>
              <button type="submit" disabled={submitting} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50">
                {submitting ? "Signing Block..." : "Record Transport Hash"}
              </button>
            </form>
          </motion.div>
        )}

        {role === "RETAILER" && !isChainComplete && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-900 rounded-2xl border border-purple-200 dark:border-purple-900 shadow-lg overflow-hidden mt-8">
            <div className="p-6 bg-purple-50 dark:bg-purple-900/20 border-b border-purple-100 dark:border-purple-800">
              <h3 className="text-lg font-bold text-purple-900 dark:text-purple-100 flex items-center gap-2"><DollarSign className="w-5 h-5"/> Set Final Retail Constraints</h3>
            </div>
            <form onSubmit={handleRetailerUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Retail Price (&#8377;)</label>
                <input
                  type="number"
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(e.target.value)}
                  required
                  placeholder="e.g., 650"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 cursor-pointer">
                <input type="checkbox" checked={markSold} onChange={(e) => setMarkSold(e.target.checked)} className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Mark Product as Sold Out</span>
              </label>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Private Key Signature</label>
                <textarea
                  value={privateKey}
                  onChange={(e) => setPrivateKey(e.target.value)}
                  required rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 font-mono text-xs text-gray-900 dark:text-white"
                />
              </div>
              <button type="submit" disabled={submitting} className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 disabled:opacity-50">
                {submitting ? "Signing Block..." : "Lock Chain & Update Ledger"}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
