"use client";

import { useEffect, useState } from "react";
import { 
  Cpu, 
  Plus, 
  Search, 
  Activity, 
  Trash2, 
  Edit, 
  ChevronRight,
  Settings,
  Zap,
  MoreVertical,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import api from "@/lib/api";

export default function DevicesPage() {
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentDevice, setCurrentDevice] = useState<any>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    ip: "",
    username: "",
    password: "",
    SNMP_RO: "public",
    reseller_id: ""
  });

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const res = await api.get("/device/");
      setDevices(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentDevice) {
        await api.put(`/device/${currentDevice.id}`, formData);
      } else {
        await api.post("/device/", formData);
      }
      fetchDevices();
      setShowModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">OLT Devices</h2>
          <p className="text-neutral-500 mt-1">Monitor and manage your hardware infrastructure.</p>
        </div>
          <button 
            onClick={() => { setCurrentDevice(null); setFormData({ name: "", ip: "", username: "", password: "", SNMP_RO: "public", reseller_id: "" }); setShowModal(true); }}
            className="flex items-center justify-center rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
          >
          <Plus className="mr-2 h-4 w-4" />
          Add New OLT
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {loading ? (
          [1, 2].map(i => <div key={i} className="h-64 bg-white/5 rounded-[40px] animate-pulse" />)
        ) : devices.map((d) => (
          <motion.div 
            key={d.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/[0.03] border border-white/10 rounded-[40px] p-8 group hover:border-blue-500/50 transition-all relative overflow-hidden"
          >
            <div className="flex items-start justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-500">
                  <Cpu size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{d.name}</h3>
                  <p className="text-sm font-mono text-neutral-500">{d.ip}</p>
                </div>
              </div>
              <div className="flex gap-2">
                  <button 
                    onClick={() => { setCurrentDevice(d); setFormData({ name: d.name, ip: d.ip, username: d.username || "", password: d.password || "", SNMP_RO: d.SNMP_RO || "public", reseller_id: d.reseller_id }); setShowModal(true); }}
                    className="p-3 rounded-xl bg-white/5 text-neutral-400 hover:text-white transition-all"
                  >
                    <Edit size={16} />
                  </button>
                  <button 
                    onClick={async () => {
                      if (!confirm(`Delete device ${d.name}?`)) return;
                      try {
                        await api.delete(`/device/${d.id}`);
                        fetchDevices();
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                <Link 
                  href={`/devices/${d.id}`}
                  className="p-3 rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all"
                >
                  <Zap size={16} />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Status</p>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  ONLINE
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1">SNMP</p>
                <div className="text-xs font-bold text-neutral-300 font-mono uppercase">{d.SNMP_RO}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Partner</p>
                <div className="text-xs font-bold text-neutral-300">Reseller {d.reseller_id}</div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-neutral-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1"><Activity size={12} /> 142 ONUs Active</span>
                <span className="flex items-center gap-1"><Settings size={12} /> v8.1.0</span>
              </div>
              <Link href={`/devices/${d.id}`} className="flex items-center gap-1 text-blue-500 font-bold hover:underline">
                Open Dashboard <ChevronRight size={14} />
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-[40px] p-10 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold">{currentDevice ? "Update OLT" : "Add New OLT"}</h3>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-500 transition-all"><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Device Name</label>
                   <input 
                     required
                     value={formData.name}
                     onChange={e => setFormData({ ...formData, name: e.target.value })}
                     className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all"
                     placeholder="OLT-JAKARTA-01"
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">IP Address</label>
                   <input 
                     required
                     value={formData.ip}
                     onChange={e => setFormData({ ...formData, ip: e.target.value })}
                     className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono"
                     placeholder="10.10.10.5"
                   />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Username OLT</label>
                     <input 
                       required
                       value={formData.username}
                       onChange={e => setFormData({ ...formData, username: e.target.value })}
                       className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono"
                       placeholder="admin"
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Password OLT</label>
                     <input 
                       required
                       type="password"
                       value={formData.password}
                       onChange={e => setFormData({ ...formData, password: e.target.value })}
                       className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono"
                     />
                   </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">SNMP Community</label>
                     <input 
                       value={formData.SNMP_RO}
                       onChange={e => setFormData({ ...formData, SNMP_RO: e.target.value })}
                       className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono"
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Assigned Partner</label>
                     <select 
                       value={formData.reseller_id}
                       onChange={e => setFormData({ ...formData, reseller_id: e.target.value })}
                       className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white text-sm"
                     >
                       <option value="1">Internal System</option>
                       <option value="2">Reseller East</option>
                     </select>
                   </div>
                 </div>

                <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2 mt-4">
                  {currentDevice ? "Apply Changes" : "Register Device"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
