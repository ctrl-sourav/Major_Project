import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";
import type { AddProductResponse } from "../types";
import { Package, Plus, QrCode, ArrowLeft, Copy, Download } from "lucide-react";

export default function FarmerAddProduct() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    productId: "",
    productName: "",
    origin: "",
    basePrice: "",
    privateKey: "",
  });
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setQrCode(null);

    try {
      const response = await api.post<AddProductResponse>("/farmer/add-product", {
        ...formData,
        basePrice: Number(formData.basePrice),
      });
      setQrCode(response.data.qrCode);
      toast.success("Product successfully added to the blockchain ledger!");
    } catch {
      toast.error("Failed to add product.");
    }
    setLoading(false);
  };

  const downloadQR = () => {
    if (!qrCode) return;
    const a = document.createElement("a");
    a.href = qrCode;
    a.download = `AgriTrace_QR_${formData.productId}.png`;
    a.click();
  };

  const copyId = () => {
    navigator.clipboard.writeText(formData.productId);
    toast.success("Product ID copied to clipboard!");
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
            Register a product on the AgriTrace ledger and generate its QR code tag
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

        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Product ID
            </label>
            <input
              type="text"
              name="productId"
              value={formData.productId}
              onChange={handleChange}
              required
              disabled={!!qrCode}
              placeholder="e.g., PROD-001"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition disabled:opacity-60"
            />
          </div>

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
              Base Price (&#8377;)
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

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Cryptographic Signature (Private Key)
            </label>
            <textarea
              name="privateKey"
              value={formData.privateKey}
              onChange={handleChange}
              required
              disabled={!!qrCode}
              rows={3}
              placeholder="Paste your RSA private key (PEM format)..."
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition font-mono text-xs disabled:opacity-60"
            />
          </div>

          {!qrCode && (
            <div className="md:col-span-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/25 flex justify-center items-center gap-2"
              >
                {loading ? <span className="animate-pulse">Mining Hash...</span> : <><Package className="w-5 h-5"/> Initialize Product Chain</>}
              </button>
            </div>
          )}
        </form>

        {/* Generated QR Code Section */}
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
                Print this QR code and affix it to the physical product payload before transport.
              </p>
              
              <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 inline-block mb-8">
                <img
                  src={qrCode}
                  alt="Product QR Code"
                  className="w-56 h-56 rounded-xl"
                />
              </div>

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
                  to={`/farmer/dashboard`}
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
