import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import {
  Shield,
  CheckCircle,
  XCircle,
  ArrowDown,
  ArrowLeft,
  Map as MapIcon,
  Download,
  KeyRound,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/useAuth";
import type { VerifyResponse, LedgerEntry, UpdateResponse } from "../types";

const roleCoords: Record<string, [number, number]> = {
  FARMER: [30.9009, 75.8572],
  DISTRIBUTOR: [28.7041, 77.1025],
  RETAILER: [19.076, 72.8777],
  ADMIN: [20.5937, 78.9629],
};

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

export default function ProductDetail() {
  const { id } = useParams();
  const { role, privateKey, setPrivateKey } = useAuth();

  const [data, setData] = useState<VerifyResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [localPrivateKey, setLocalPrivateKey] = useState(privateKey || "");
  const [transportInfo, setTransportInfo] = useState("");
  const [quantityReceived, setQuantityReceived] = useState("");
  const [currentPrice, setCurrentPrice] = useState("");
  const [markSold, setMarkSold] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLocalPrivateKey(privateKey || "");
  }, [privateKey]);

  const fetchProduct = useCallback(async () => {
    if (!id) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await api.get<VerifyResponse>(`/verify/${id}`);
      setData(response.data);
    } catch {
      setData(null);
      toast.error("Product not found on ledger");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchProduct();
  }, [fetchProduct]);

  const syncPrivateKey = (value: string) => {
    setLocalPrivateKey(value);
    setPrivateKey(value || null);
  };

  const handleDistributorUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setSubmitting(true);
    try {
      await api.post<UpdateResponse>("/distributor/update", {
        productId: id,
        transportInfo,
        quantityReceived: Number(quantityReceived),
        privateKey: localPrivateKey,
      });
      toast.success("Transport step signed and appended to the ledger.");
      setTransportInfo("");
      setQuantityReceived("");
      await fetchProduct();
    } catch {
      // handled by interceptor
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetailerUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setSubmitting(true);
    try {
      await api.post<UpdateResponse>("/retailer/update-price", {
        productId: id,
        currentPrice: Number(currentPrice),
        markSold,
        privateKey: localPrivateKey,
      });
      toast.success("Retail block signed and appended to the ledger.");
      setCurrentPrice("");
      setMarkSold(false);
      await fetchProduct();
    } catch {
      // handled by interceptor
    } finally {
      setSubmitting(false);
    }
  };

  const downloadPDF = async () => {
    setGeneratingPDF(true);
    const element = document.getElementById("certificate-content");
    if (!element || !id) {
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
      pdf.save(`AgriTrace_${id}_Audit.pdf`);
    } catch (error) {
      console.error(error);
    } finally {
      setGeneratingPDF(false);
    }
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

  const routePoints = data.history.map((entry) => roleCoords[entry.ownerRole] || roleCoords.ADMIN);
  const latestEntry = data.history[data.history.length - 1];
  const isChainComplete = latestEntry?.ownerRole === "RETAILER" && latestEntry?.markSold === true;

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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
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
                      {entry.productName && <p className="text-sm">Product: {entry.productName}</p>}
                      {entry.origin && <p className="text-sm">Origin: {entry.origin}</p>}
                      {entry.quantity != null && <p className="text-sm">Quantity: {entry.quantity}</p>}
                      {entry.transportInfo && <p className="text-sm">Transport: {entry.transportInfo}</p>}
                      {entry.quantityReceived != null && <p className="text-sm">Quantity Received: {entry.quantityReceived}</p>}
                      {entry.currentPrice != null && <p className="text-sm font-bold text-purple-600">Retail Price: ₹{entry.currentPrice}</p>}
                      {entry.markSold != null && <p className="text-sm">Marked Sold: {entry.markSold ? "Yes" : "No"}</p>}
                      {entry.signerUserId && <p className="text-xs text-gray-500">Signed by: {entry.signerUserId}</p>}
                      <div className="mt-2 bg-gray-50 dark:bg-gray-950 p-2 rounded max-w-full overflow-hidden">
                        <p className="text-[10px] uppercase font-bold text-gray-500 mb-0.5">SHA-256 Hash</p>
                        <p className="text-xs font-mono text-gray-700 dark:text-gray-400 break-all">{entry.currentHash}</p>
                      </div>
                    </div>
                  </div>
                  {index < data.history.length - 1 && (
                    <div className="flex justify-center -my-2 relative z-10">
                      <ArrowDown className="w-4 h-4 text-gray-400 bg-white dark:bg-gray-900 rounded-full" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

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
                  {data.history.map((entry, index) => (
                    <Marker position={roleCoords[entry.ownerRole] || roleCoords.ADMIN} key={`marker-${index}`}>
                      <Popup>
                        <strong>{entry.ownerRole}</strong>
                        {entry.signerUserId ? <p>{entry.signerUserId}</p> : null}
                      </Popup>
                    </Marker>
                  ))}
                  {routePoints.length > 1 && (
                    <Polyline positions={routePoints} pathOptions={{ color: "#3b82f6", weight: 4 }} />
                  )}
                </MapContainer>
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {(role === "DISTRIBUTOR" || role === "RETAILER") && !isChainComplete && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg overflow-hidden mt-8">
            <div className="p-6 bg-gray-50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-800">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <KeyRound className="w-5 h-5" />
                Sign Next Supply Chain Step
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                The private key below is reused from your browser storage and can be replaced if needed.
              </p>
            </div>

            <div className="p-6 border-b border-gray-100 dark:border-gray-800">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Private Key</label>
              <textarea
                value={localPrivateKey}
                onChange={(e) => syncPrivateKey(e.target.value)}
                required
                rows={4}
                placeholder="Paste PEM format..."
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 font-mono text-xs text-gray-900 dark:text-white"
              />
            </div>

            {role === "DISTRIBUTOR" && (
              <form onSubmit={handleDistributorUpdate} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Transport & Location Details</label>
                  <textarea
                    value={transportInfo}
                    onChange={(e) => setTransportInfo(e.target.value)}
                    required
                    rows={3}
                    placeholder="e.g., Arrived at central cold storage facility..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Quantity Received</label>
                  <input
                    type="number"
                    value={quantityReceived}
                    onChange={(e) => setQuantityReceived(e.target.value)}
                    required
                    min="1"
                    placeholder="e.g., 100"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                <button type="submit" disabled={submitting} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50">
                  {submitting ? "Signing Block..." : "Record Transport Hash"}
                </button>
              </form>
            )}

            {role === "RETAILER" && (
              <form onSubmit={handleRetailerUpdate} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Retail Price (₹)</label>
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
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Mark Product as Sold</span>
                </label>
                <button type="submit" disabled={submitting} className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 disabled:opacity-50">
                  {submitting ? "Signing Block..." : "Lock Chain & Update Ledger"}
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
