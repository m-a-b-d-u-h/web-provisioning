"use client";

import { useState } from "react";
import { 
  Radio, 
  Search, 
  Filter, 
  ChevronRight, 
  Activity, 
  Signal, 
  Zap,
  MoreVertical,
  X,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/api";

export default function OnuSearchPage() {
  const [query, setQuery] = useState("");
  const [onus, setOnus] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    try {
      const res = await api.get(`/onu/search?query=${query}`);
      setOnus(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white">Global ONU Search</h2>
        <p className="text-neutral-500 mt-1">Locate any modem across all registered OLT devices.</p>
      </div>

      <div className="bg-white/[0.03] border border-white/10 p-8 rounded-[40px] backdrop-blur-xl">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text" 
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Enter Serial Number or Customer Description..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500/50 transition-all shadow-inner"
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="px-10 py-4 rounded-2xl bg-blue-600 text-white font-bold flex items-center gap-3 hover:bg-blue-500 disabled:opacity-50 transition-all shadow-xl shadow-blue-600/20"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <><Search size={20} /> Locate ONU</>}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {onus.length === 0 && !loading ? (
          <div className="col-span-full h-64 flex flex-col items-center justify-center text-neutral-700 opacity-50">
            <Radio size={48} className="mb-4" />
            <p className="text-sm font-bold uppercase tracking-widest">Enter a query to start searching</p>
          </div>
        ) : onus.map((onu, i) => (
          <motion.div 
            key={onu.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white/[0.03] border border-white/10 p-8 rounded-[40px] group hover:border-blue-500/50 transition-all"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                <Radio size={24} />
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-wider border border-emerald-500/20">
                ACTIVE
              </span>
            </div>

            <h3 className="text-xl font-black text-white mb-1 uppercase tracking-tight">{onu.desc || "Unlabeled ONU"}</h3>
            <p className="text-xs font-mono text-neutral-500 mb-6">{onu.SN}</p>

            <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5 mb-6">
              <div>
                <p className="text-[10px] text-neutral-600 uppercase font-bold mb-1">Status</p>
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Activity size={12} className="text-blue-500" /> Online
                </div>
              </div>
              <div>
                <p className="text-[10px] text-neutral-600 uppercase font-bold mb-1">Signal</p>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                  <Signal size={12} /> -21.4 dBm
                </div>
              </div>
            </div>

            <button className="w-full py-3 rounded-2xl bg-white/5 border border-white/10 text-xs font-bold text-neutral-400 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center gap-2">
              Management Dashboard <ChevronRight size={14} />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
