import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import type { UpdateResponse } from "../types";
import { Truck, MapPin, CheckCircle } from "lucide-react";

export default function DistributorDashboard() {
  const [formData, setFormData] = useState({
    productId: "",
    transportInfo: "",
    privateKey: "",
  });
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.productId.trim()) {
      toast.error("Product ID is required");
      return;
    }
    if (!formData.transportInfo.trim()) {
      toast.error("Transport details are required");
      return;
    }
    if (!formData.privateKey.trim()) {
      toast.error("Private key is required");
      return;
    }

    setLoading(true);
    setLastUpdate(null);

    try {
      const response = await api.post<UpdateResponse>("/distributor/update", formData);
      setLastUpdate(response.data.entry.currentHash);
      toast.success("Transport update signed and recorded on ledger!");
      setFormData({ productId: "", transportInfo: "", privateKey: "" });
    } catch {
      // handled by interceptor
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Distributor Dashboard
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Record transport and logistics information on the blockchain
        </p>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
              <Truck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Role</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">Distributor</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Action</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                Sign Transport Entry
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Update Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm"
      >
        <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
            <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Update Transport Details
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Sign and add logistics information to the product ledger
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Product ID
            </label>
            <input
              type="text"
              name="productId"
              value={formData.productId}
              onChange={handleChange}
              required
              placeholder="Enter the product ID to update"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Transport / Logistics Details
            </label>
            <textarea
              name="transportInfo"
              value={formData.transportInfo}
              onChange={handleChange}
              required
              rows={3}
              placeholder="e.g., Shipped via cold chain from Punjab warehouse to Delhi distribution center"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Private Key
            </label>
            <textarea
              name="privateKey"
              value={formData.privateKey}
              onChange={handleChange}
              required
              rows={3}
              placeholder="Paste your RSA private key (PEM format)"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition font-mono text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/25"
          >
            {loading ? "Signing & Updating..." : "Sign & Update Ledger"}
          </button>
        </form>

        {/* Success */}
        {lastUpdate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-6 mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl"
          >
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                Update Recorded Successfully
              </p>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Ledger Hash:{" "}
              <span className="font-mono text-xs break-all">{lastUpdate}</span>
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
