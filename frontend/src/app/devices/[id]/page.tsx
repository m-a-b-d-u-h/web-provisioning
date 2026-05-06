"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { 
  Search, 
  Plus, 
  Cpu, 
  Radio, 
  Activity, 
  Signal, 
  Terminal, 
  ChevronRight, 
  RefreshCw,
  RefreshCw as Loader2,
  Zap,
  Trash2,
  Edit,
  Power,
  Layers,
  ArrowLeft,
  Settings
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import api from "@/lib/api";

export default function DeviceDetailPage() {
  const { id } = useParams();
  const [device, setDevice] = useState<any>(null);
  const [deviceStatus, setDeviceStatus] = useState<string>("Unknown");
  const [autofind, setAutofind] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [onus, setOnus] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"onus" | "autofind" | "services">("onus");
  const [logs, setLogs] = useState<string[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchDeviceData();
  }, [id]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const fetchDeviceData = async () => {
    try {
      const [devRes, statusRes, autoRes, srvRes, onuRes] = await Promise.all([
        api.get(`/device/${id}`),
        api.get(`/device/${id}/status`),
        api.get(`/device/${id}/onu/autofind`),
        api.get(`/device/${id}/services`),
        api.post(`/device/${id}/onu/search/sn`, { sn: "" }) // Fetch all ONUs
      ]);
      setDevice(devRes.data);
      setDeviceStatus(statusRes.data.status);
      setAutofind(autoRes.data);
      setServices(srvRes.data);
      setOnus(onuRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action: string, data: any) => {
    setLogs(prev => [...prev, `[INIT] Executing ${action} on ONU...`]);
    try {
      let res: any;
      if (action === "RESET") {
        res = await api.post(`/device/${id}/onu/reset`, { FSP: data.FSP, ONTID: data.ONTID });
      } else if (action === "OPTICAL") {
        res = await api.post(`/device/${id}/onu/optical`, { FSP: data.FSP, ONTID: data.ONTID });
        setLogs(prev => [...prev, `✅ Optical Power: ${res.data.ONU_RX} dBm`]);
        return;
      }
      setLogs(prev => [...prev, `✅ Action ${action} completed successfully.`]);
    } catch (err) {
      setLogs(prev => [...prev, `❌ Error executing ${action}.`]);
    }
  };

  const handleDeleteONU = async (onu: any) => {
    if (!confirm(`Delete ONU ${onu.desc} (${onu.SN})?`)) return;
    try {
      await api.delete(`/device/${id}/onu/delete`, {
        data: { FSP: onu.FSP, ONTID: onu.ONTID, SN: onu.SN, Description: onu.desc }
      });
      fetchDeviceData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="h-96 flex items-center justify-center"><Loader2 className="animate-spin text-blue-500" /></div>;

  return (
    <div className="space-y-8 pb-20">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-neutral-500">
        <Link href="/devices" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft size={14} /> Back to Devices
        </Link>
        <ChevronRight size={12} />
        <span className="text-white font-bold">{device.name}</span>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-white/[0.03] border border-white/10 rounded-[40px] p-8 flex items-center gap-8">
          <div className="w-20 h-20 rounded-[28px] bg-blue-600 flex items-center justify-center shadow-2xl shadow-blue-600/30">
            <Cpu size={40} className="text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white tracking-tight">{device.name}</h1>
            <div className="flex items-center gap-4 mt-2">
               <span className="text-sm font-mono text-neutral-500">{device.ip}</span>
               <div className="h-1 w-1 rounded-full bg-neutral-700" />
               <div className={`flex items-center gap-1.5 text-xs font-bold ${deviceStatus === "Online" ? "text-emerald-500" : "text-red-500"}`}>
                 <div className={`w-2 h-2 rounded-full ${deviceStatus === "Online" ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
                 SYSTEM {deviceStatus?.toUpperCase() || "UNKNOWN"}
               </div>
             </div>
          </div>
          <div className="ml-auto hidden md:flex gap-4">
             <div className="text-center">
               <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1 tracking-widest">Interface Count</p>
               <p className="text-lg font-bold text-white">{onus.length}</p>
             </div>
             <div className="w-px h-10 bg-white/5" />
             <div className="text-center">
               <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1 tracking-widest">Autofind</p>
               <p className="text-lg font-bold text-white">{autofind.length}</p>
             </div>
           </div>
        </div>
         <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[40px] p-8 text-white relative overflow-hidden group">
           <Zap className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10 group-hover:scale-110 transition-transform" />
           <h4 className="text-sm font-bold uppercase tracking-widest opacity-80">Connected ONUs</h4>
           <p className="text-5xl font-black mt-2">{onus.length}</p>
           <div className="mt-4 flex items-center gap-2 text-xs font-bold bg-white/20 w-fit px-3 py-1 rounded-full backdrop-blur-sm">
             <Activity size={12} /> Total ONUs
           </div>
         </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-8 space-y-6">
          {/* Tabs */}
          <div className="flex p-1.5 bg-white/5 border border-white/5 rounded-2xl w-fit">
            {[
              { id: "onus", label: "Active ONUs", icon: Radio },
              { id: "autofind", label: "Autofind", icon: Search },
              { id: "services", label: "Service Ports", icon: Layers }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  activeTab === tab.id ? "bg-white/10 text-white shadow-xl" : "text-neutral-500 hover:text-neutral-300"
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
                {tab.id === "autofind" && autofind.length > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-md bg-blue-600 text-[10px] text-white">{autofind.length}</span>
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="bg-white/[0.03] border border-white/10 rounded-[32px] overflow-hidden min-h-[400px]">
            {activeTab === "autofind" ? (
              <div className="p-6 space-y-4">
                {autofind.length === 0 ? (
                  <div className="h-64 flex flex-col items-center justify-center text-neutral-600 opacity-50">
                    <Search size={48} className="mb-4" />
                    <p>No new modems detected.</p>
                  </div>
                ) : (
                  autofind.map((u, i) => (
                    <div key={i} className="p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between group hover:bg-white/[0.08] transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                          <Radio size={20} />
                        </div>
                        <div>
                          <p className="font-mono font-bold text-white">{u.SN}</p>
                          <p className="text-xs text-neutral-500">Slot/PON: {u.FSP} | Type: {u.OntType}</p>
                        </div>
                      </div>
                      <button className="px-6 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20">
                        Provision
                      </button>
                    </div>
                  ))
                )}
              </div>
             ) : activeTab === "onus" ? (
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead>
                     <tr className="border-b border-white/5 text-[10px] uppercase font-bold text-neutral-500 tracking-widest">
                       <th className="px-8 py-5">ONT Description</th>
                       <th className="px-8 py-5">SN</th>
                       <th className="px-8 py-5">Interface (FSP)</th>
                       <th className="px-8 py-5">Status</th>
                       <th className="px-8 py-5 text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5">
                     {onus.length === 0 ? (
                       <tr>
                         <td colSpan={5} className="px-8 py-12 text-center text-neutral-600">
                           No ONUs found on this device
                         </td>
                       </tr>
                     ) : onus.map((onu) => (
                       <tr key={onu.ONTID} className="group hover:bg-white/[0.02] transition-all">
                         <td className="px-8 py-6">
                           <p className="font-bold text-white">{onu.desc}</p>
                         </td>
                         <td className="px-8 py-6 text-sm text-neutral-400 font-mono">{onu.SN}</td>
                         <td className="px-8 py-6 text-sm text-neutral-400 font-mono">{onu.FSP}</td>
                         <td className="px-8 py-6">
                           <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500">
                             <Activity size={12} /> {onu.status?.toUpperCase() || "ONLINE"}
                           </div>
                         </td>
                         <td className="px-8 py-6 text-right">
                           <div className="flex items-center justify-end gap-2">
                             <button onClick={() => handleAction("OPTICAL", { FSP: onu.FSP, ONTID: onu.ONTID })} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-neutral-400 hover:text-white transition-all" title="Check Optical Power">
                               <Signal size={16} />
                             </button>
                             <button onClick={() => handleAction("RESET", { FSP: onu.FSP, ONTID: onu.ONTID })} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-neutral-400 hover:text-yellow-500 transition-all" title="Reset ONT">
                               <Power size={16} />
                             </button>
                             <button onClick={() => handleDeleteONU(onu)} className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all" title="Delete ONT">
                               <Trash2 size={16} />
                             </button>
                           </div>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            ) : (
              <div className="p-6">
                <div className="space-y-3">
                  {services.length === 0 ? (
                    <div className="text-center text-neutral-600 py-8">No services found</div>
                  ) : services.map(s => (
                    <div key={s.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Layers size={16} className="text-blue-500" />
                        <div>
                          <p className="text-sm font-bold text-white">Service Port ID: {s.id}</p>
                          <p className="text-xs text-neutral-500 font-mono">VLAN: {s.vlan}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-neutral-600 uppercase">VLAN: {s.vlan}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Execution Console */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-black border border-white/10 rounded-[32px] overflow-hidden flex flex-col h-[500px] shadow-2xl relative">
            <div className="px-6 py-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2 text-xs uppercase tracking-widest text-neutral-400">
                <Terminal size={14} className="text-blue-500" />
                Live Command Output
              </h3>
              <button onClick={() => setLogs([])} className="text-[10px] text-neutral-600 hover:text-white">Clear</button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto font-mono text-xs space-y-2 bg-[#050505]">
              {logs.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-neutral-700 opacity-50">
                  <Terminal size={32} className="mb-4" />
                  <p>Awaiting user commands...</p>
                </div>
              )}
              {logs.map((log, i) => (
                <div key={i} className="flex items-start gap-2">
                  <ChevronRight size={12} className="mt-0.5 opacity-20 text-blue-500" />
                  <span className={log.startsWith("✅") ? "text-emerald-400" : log.startsWith("❌") ? "text-red-400" : "text-neutral-400"}>
                    {log}
                  </span>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/10 rounded-[32px] p-6 space-y-4">
            <h4 className="font-bold text-sm">Device Tools</h4>
            <div className="grid grid-cols-2 gap-3">
              <button className="p-4 rounded-2xl bg-white/5 border border-white/5 text-left hover:border-blue-500/50 transition-all">
                <RefreshCw size={20} className="text-blue-500 mb-2" />
                <p className="text-[10px] font-bold uppercase text-neutral-400 leading-none">Sync</p>
                <p className="text-[8px] text-neutral-600 mt-1">Config & Status</p>
              </button>
              <button className="p-4 rounded-2xl bg-white/5 border border-white/5 text-left hover:border-blue-500/50 transition-all">
                <Settings size={20} className="text-blue-500 mb-2" />
                <p className="text-[10px] font-bold uppercase text-neutral-400 leading-none">Profile</p>
                <p className="text-[8px] text-neutral-600 mt-1">Global Settings</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

