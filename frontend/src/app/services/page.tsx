"use client";

import { useEffect, useState } from "react";
import { 
  Network, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  X,
  Layers,
  Settings2,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/api";

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentService, setCurrentService] = useState<any>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    serviceprofile_id: "",
    lineprofile_id: "",
    gemport: "",
    vlan: "",
    device_id: "",
    acs: false,
    acs_gemport: "",
    acs_vlan: "",
    acsprofile_id: ""
  });
  const [devices, setDevices] = useState<any[]>([]);

  useEffect(() => {
    fetchServices();
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const res = await api.get("/device/");
      setDevices(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchServices = async () => {
    try {
      const res = await api.get("/service/");
      setServices(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentService) {
        await api.put(`/service/${currentService.id}`, formData);
      } else {
        await api.post("/service/", formData);
      }
      fetchServices();
      setShowModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this service profile?")) return;
    try {
      await api.delete(`/service/${id}`);
      fetchServices();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Service Profiles</h2>
          <p className="text-neutral-500 mt-1">Define Line and Service profiles for ONU provisioning.</p>
        </div>
        <button 
                 onClick={() => { setCurrentService(null); setFormData({ name: "", serviceprofile_id: "", lineprofile_id: "", gemport: "", vlan: "", device_id: "", acs: false, acs_gemport: "", acs_vlan: "", acsprofile_id: "" }); setShowModal(true); }}
           className="flex items-center justify-center rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
         >
          <Plus className="mr-2 h-4 w-4" />
          Create Profile
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-white/5 rounded-[32px] animate-pulse" />
          ))
        ) : services.map((s) => (
          <motion.div 
            key={s.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/[0.03] border border-white/10 p-8 rounded-[32px] group hover:border-blue-500/50 transition-all relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                 <button 
                     onClick={() => { 
                        setCurrentService(s); 
                        setFormData({ 
                          name: s.name, 
                          serviceprofile_id: s.serviceprofile_id || "", 
                          lineprofile_id: s.lineprofile_id || "", 
                          gemport: s.gemport || "", 
                          vlan: s.vlan || "", 
                          device_id: s.device?.id?.toString() || "",
                          acs: s.acs || false,
                          acs_gemport: s.acs_gemport || "",
                          acs_vlan: s.acs_vlan || "",
                          acsprofile_id: s.acsprofile_id || ""
                        }); 
                        setShowModal(true); 
                      }}
                    className="p-2 rounded-lg bg-white/5 text-neutral-400 hover:text-white"
                  >
                <Edit size={14} />
              </button>
              <button 
                onClick={() => handleDelete(s.id)}
                className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white"
              >
                <Trash2 size={14} />
              </button>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-6 group-hover:scale-110 transition-transform">
              <Network size={24} />
            </div>

            <h3 className="text-xl font-bold text-white mb-4">{s.name}</h3>
            
             <div className="space-y-3">
               <div className="flex items-center justify-between text-xs">
                 <span className="text-neutral-500 uppercase font-bold tracking-widest">Service Profile ID</span>
                 <span className="text-neutral-300 font-mono">{s.serviceprofile_id}</span>
               </div>
               <div className="flex items-center justify-between text-xs">
                 <span className="text-neutral-500 uppercase font-bold tracking-widest">Line Profile ID</span>
                 <span className="text-neutral-300 font-mono">{s.lineprofile_id}</span>
               </div>
               <div className="flex items-center justify-between text-xs">
                 <span className="text-neutral-500 uppercase font-bold tracking-widest">VLAN</span>
                 <span className="text-neutral-300 font-mono">{s.vlan}</span>
               </div>
               <div className="flex items-center justify-between text-xs">
                 <span className="text-neutral-500 uppercase font-bold tracking-widest">Device ID</span>
                 <span className="text-neutral-300 font-mono">{s.device_id}</span>
               </div>
             </div>

            <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500">
                <Activity size={12} /> ACTIVE
              </div>
              <span className="text-[10px] text-neutral-600 font-mono">ID: {s.id}</span>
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
                <h3 className="text-2xl font-bold">{currentService ? "Update Profile" : "Create Profile"}</h3>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-500 transition-all"><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Profile Name</label>
                  <input 
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all"
                    placeholder="e.g. ONT_BRIDGE_1001"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Service Profile ID</label>
                    <input 
                      required
                      value={formData.serviceprofile_id}
                      onChange={e => setFormData({ ...formData, serviceprofile_id: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Line Profile ID</label>
                    <input 
                      required
                      value={formData.lineprofile_id}
                      onChange={e => setFormData({ ...formData, lineprofile_id: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Gemport</label>
                    <input 
                      required
                      value={formData.gemport}
                      onChange={e => setFormData({ ...formData, gemport: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">VLAN</label>
                    <input 
                      required
                      value={formData.vlan}
                      onChange={e => setFormData({ ...formData, vlan: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono text-sm"
                    />
                  </div>
                </div>
                 <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Device</label>
                   <select 
                     required
                     value={formData.device_id}
                     onChange={e => setFormData({ ...formData, device_id: e.target.value })}
                     className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white text-sm"
                   >
                     <option value="">Select Device</option>
                     {devices.map(d => (
                       <option key={d.id} value={d.id}>{d.name}</option>
                     ))}
                   </select>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">ACS</label>
                     <select 
                       value={formData.acs ? "true" : "false"}
                       onChange={e => setFormData({ ...formData, acs: e.target.value === "true" })}
                       className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white text-sm"
                     >
                       <option value="false">No</option>
                       <option value="true">Yes</option>
                     </select>
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">ACS Gemport</label>
                     <input 
                       value={formData.acs_gemport}
                       onChange={e => setFormData({ ...formData, acs_gemport: e.target.value })}
                       className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono text-sm"
                     />
                   </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">ACS VLAN</label>
                     <input 
                       value={formData.acs_vlan}
                       onChange={e => setFormData({ ...formData, acs_vlan: e.target.value })}
                       className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono text-sm"
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">ACS Profile ID</label>
                     <input 
                       value={formData.acsprofile_id}
                       onChange={e => setFormData({ ...formData, acsprofile_id: e.target.value })}
                       className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all font-mono text-sm"
                     />
                   </div>
                 </div>

                <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2 mt-4">
                  {currentService ? "Update Config" : "Save Profile"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
