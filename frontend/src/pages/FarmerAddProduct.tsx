import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Package,
  Plus,
  QrCode,
  ArrowLeft,
  Copy,
  Download,
  KeyRound,
  ShieldAlert,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/useAuth";
import type { AddProductResponse } from "../types";

export default function FarmerAddProduct() {
  const { privateKey, setPrivateKey } = useAuth();
  const [formData, setFormData] = useState({
    productName: "",
    origin: "",
    quantity: "",
    basePrice: "",
  });
  const [recoveryKey, setRecoveryKey] = useState("");
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [productId, setProductId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveRecoveryKey = () => {
    if (!recoveryKey.trim()) {
      toast.error("Paste the farmer private key first.");
      return;
    }

    setPrivateKey(recoveryKey.trim());
    setRecoveryKey("");
    toast.success("Private key saved to this browser for the logged-in farmer.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!privateKey) {
      toast.error("No private key is stored for this farmer in this browser.");
      return;
    }

    setLoading(true);
    setQrCode(null);
    setProductId(null);

    try {
      const response = await api.post<AddProductResponse>("/farmer/add-product", {
        ...formData,
        quantity: Number(formData.quantity),
        basePrice: Number(formData.basePrice),
        privateKey,
      });
      setQrCode(response.data.qrCode);
      setProductId(response.data.entry.productId);
      toast.success("Product successfully added to the blockchain ledger.");
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    if (!qrCode) return;
    const a = document.createElement("a");
    a.href = qrCode;
    a.download = `AgriTrace_QR_${productId || "product"}.png`;
    a.click();
  };

  const copyId = () => {
    if (!productId) {
      return;
    }

    navigator.clipboard.writeText(productId);
    toast.success("Product ID copied to clipboard.");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <Link
          to="/farmer/dashboard"
          className="p-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Product</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Register a product on the AgriTrace ledger and generate its QR code tag.
          </p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
      >
          <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3 bg-gray-50/50 dark:bg-gray-800/20">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
            <Plus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">Product Details</h2>
          </div>
        </div>

        <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/20">
          {privateKey ? (
            <div className="flex items-start gap-3">
              <KeyRound className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Farmer private key is already available in this browser.
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  The add-product request will sign with the stored private key automatically. No manual field is required here.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    No private key is stored for this farmer in this browser.
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Restore the farmer private key once below. After saving it, product creation will use it automatically.
                  </p>
                </div>
              </div>

              <textarea
                value={recoveryKey}
                onChange={(e) => setRecoveryKey(e.target.value)}
                rows={4}
                placeholder="Paste the farmer private key (PEM format)..."
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition font-mono text-xs"
              />

              <button
                type="button"
                onClick={handleSaveRecoveryKey}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                Save Private Key
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Product Name
            </label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              required
              disabled={!!qrCode}
              placeholder="e.g., Premium Basmati Rice"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Origin Region
            </label>
            <input
              type="text"
              name="origin"
              value={formData.origin}
              onChange={handleChange}
              required
              disabled={!!qrCode}
              placeholder="e.g., Punjab, India"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Quantity
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              required
              disabled={!!qrCode}
              placeholder="e.g., 100"
              min="1"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Base Price (INR)
            </label>
            <input
              type="number"
              name="basePrice"
              value={formData.basePrice}
              onChange={handleChange}
              required
              disabled={!!qrCode}
              placeholder="e.g., 500"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:opacity-60"
            />
          </div>

          {!qrCode && (
            <div className="md:col-span-2 pt-2">
              <button
                type="submit"
                disabled={loading || !privateKey}
                className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/25 flex justify-center items-center gap-2"
              >
                {loading ? (
                  <span className="animate-pulse">Signing genesis block...</span>
                ) : (
                  <>
                    <Package className="w-5 h-5" />
                    Initialize Product Chain
                  </>
                )}
              </button>
            </div>
          )}
        </form>

        {qrCode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="border-t border-gray-200 dark:border-gray-800 bg-emerald-50/50 dark:bg-emerald-900/10"
          >
            <div className="p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4 border border-emerald-200 dark:border-emerald-800 shadow-sm">
                <QrCode className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>

              <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">
                Digital Passport Generated
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-sm mx-auto mb-6 font-medium">
                Print this QR code and attach it to the physical product before transport.
              </p>

              <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 inline-block mb-8">
                <img src={qrCode} alt="Product QR Code" className="w-56 h-56 rounded-xl" />
              </div>

              {productId && (
                <p className="text-sm font-mono text-gray-700 dark:text-gray-300 mb-6 break-all">
                  Product ID: {productId}
                </p>
              )}

              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <button
                  onClick={downloadQR}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download QR
                </button>
                <button
                  onClick={copyId}
                  className="w-full sm:w-auto px-6 py-3 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-white rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-gray-800 transition flex items-center justify-center gap-2"
                >
                  <Copy className="w-4 h-4" /> Copy Product ID
                </button>
                <Link
                  to="/farmer/dashboard"
                  className="text-blue-600 dark:text-blue-400 font-bold hover:underline ml-2"
                >
                  Back to Dashboard
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
