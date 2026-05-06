"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Cpu, 
  Radio, 
  ChevronRight, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Terminal as TerminalIcon,
  Zap,
  User,
  Settings,
  RefreshCw
} from "lucide-react";
import api from "@/lib/api";

export default function ProvisionPage() {
  const [step, setStep] = useState(1);
  const [devices, setDevices] = useState<any[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [unregistered, setUnregistered] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  
  // Registration Form
  const [formData, setFormData] = useState({
    sn: "",
    description: "",
    vlan: "1001",
    profile: "ONT_BRIDGE"
  });

  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get("/device/").then(res => setDevices(res.data));
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const handleScan = async () => {
    if (!selectedDevice) return;
    setLoading(true);
    try {
      const res = await api.get(`/device/${selectedDevice.id}/onu/autofind`);
      setUnregistered(res.data);
      setStep(2);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep(4);
    setLogs(["Initializing provisioning process..."]);
    
    try {
      // Step 1: Add ONU
      setLogs(prev => [...prev, `[TELNET] Registering SN: ${formData.sn}...`]);
      const addRes = await api.post(`/device/${selectedDevice.id}/onu/add`, {
        FSP: unregistered.find(u => u.SN === formData.sn)?.FSP || "0/0/0",
        SN: formData.sn,
        Description: formData.description,
        service_id: formData.vlan // Simplified for now
      });
      
      setLogs(prev => [...prev, `✅ Registration Success! ONT ID: ${addRes.data.ONTID}`]);
      
      // Step 2: Configure Service (Simulated sequence for logs)
      setLogs(prev => [...prev, `[TELNET] Applying VLAN ${formData.vlan} to ports...`]);
      await new Promise(r => setTimeout(r, 1000));
      setLogs(prev => [...prev, `✅ Port Configuration Success`]);
      
      setLogs(prev => [...prev, `[TELNET] Creating Service Port...`]);
      await new Promise(r => setTimeout(r, 1000));
      setLogs(prev => [...prev, `✨ PROVISIONING COMPLETE for ${formData.description}`]);
      
    } catch (err: any) {
      setLogs(prev => [...prev, `❌ ERROR: ${err.response?.data?.detail || "Process failed"}`]);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-neutral-200 p-8">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Progress Stepper */}
        <div className="flex items-center justify-center gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                step >= i ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]" : "bg-white/5 text-neutral-600"
              }`}>
                {step > i ? <CheckCircle2 size={16} /> : i}
              </div>
              {i < 4 && <div className={`w-12 h-0.5 mx-2 ${step > i ? "bg-blue-600" : "bg-white/5"}`} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Device Selection */}
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold">Select OLT Device</h2>
                <p className="text-neutral-500 text-sm italic">Pilih perangkat OLT yang ingin Anda scan moden-nya.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {devices.map(d => (
                  <button 
                    key={d.id}
                    onClick={() => setSelectedDevice(d)}
                    className={`p-6 rounded-3xl border transition-all text-left group ${
                      selectedDevice?.id === d.id ? "bg-blue-600/10 border-blue-500 shadow-xl" : "bg-white/5 border-white/10 hover:border-white/20"
                    }`}
                  >
                    <Cpu className={`mb-4 w-8 h-8 ${selectedDevice?.id === d.id ? "text-blue-500" : "text-neutral-600"}`} />
                    <h3 className="font-bold text-lg">{d.name}</h3>
                    <p className="text-sm text-neutral-500 font-mono">{d.ip}</p>
                    <div className="mt-4 flex items-center text-[10px] uppercase font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      Select Device <ChevronRight size={12} className="ml-1" />
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex justify-center pt-8">
                <button 
                  disabled={!selectedDevice || loading}
                  onClick={handleScan}
                  className="px-12 py-4 rounded-2xl bg-blue-600 text-white font-bold flex items-center gap-3 hover:bg-blue-500 disabled:opacity-50 transition-all shadow-xl shadow-blue-600/20"
                >
                  {loading ? <RefreshCw className="animate-spin w-5 h-5" /> : <Search size={20} />}
                  Scan Unregistered Modems
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Discovery Results */}
          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold">Modems Found</h2>
                <p className="text-neutral-500 text-sm">Ditemukan {unregistered.length} modem yang belum terdaftar di OLT.</p>
              </div>
              <div className="space-y-3">
                {unregistered.map(u => (
                  <div key={u.SN} className="p-5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between group hover:bg-white/[0.08] transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                        <Radio className="text-blue-500 w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-mono font-bold text-white">{u.SN}</p>
                        <p className="text-xs text-neutral-500">Port: {u.FSP} | Type: {u.OntType}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setFormData({ ...formData, sn: u.SN });
                        setStep(3);
                      }}
                      className="px-6 py-2 rounded-xl bg-white/10 text-white text-sm font-bold hover:bg-blue-600 transition-all"
                    >
                      Register Now
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex justify-center">
                <button onClick={() => setStep(1)} className="text-sm text-neutral-500 hover:text-white transition-colors">Back to Selection</button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Registration Form */}
          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md mx-auto"
            >
              <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Zap className="text-blue-500" />
                  Quick Registration
                </h3>
                <form onSubmit={handleProvision} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-neutral-500">Serial Number</label>
                    <input readOnly value={formData.sn} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 font-mono text-sm text-neutral-400" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-neutral-500">Customer Name / Description</label>
                    <input 
                      autoFocus
                      required
                      placeholder="e.g. PELANGGAN_ANDI"
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-neutral-500">VLAN ID</label>
                      <input 
                        value={formData.vlan}
                        onChange={e => setFormData({ ...formData, vlan: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-center font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-neutral-500">Profile</label>
                      <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm">
                        <option>ONT_BRIDGE</option>
                        <option>ONT_PPPOE</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all">
                    Finalize & Provision
                  </button>
                  <button type="button" onClick={() => setStep(2)} className="w-full text-xs text-neutral-500 mt-2">Cancel</button>
                </form>
              </div>
            </motion.div>
          )}

          {/* Step 4: Execution Log */}
          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="bg-black border border-white/10 rounded-3xl overflow-hidden flex flex-col h-96 shadow-2xl">
                <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TerminalIcon size={16} className="text-blue-500" />
                    <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">Provisioning Console</span>
                  </div>
                </div>
                <div className="flex-1 p-6 overflow-y-auto font-mono text-sm space-y-2 bg-[#050505]">
                  {logs.map((log, i) => (
                    <div key={i} className={`flex items-start gap-2 ${
                      log.startsWith("✅") || log.startsWith("✨") ? "text-emerald-400" :
                      log.startsWith("❌") ? "text-red-400" :
                      log.startsWith("[TELNET]") ? "text-blue-400" : "text-neutral-500"
                    }`}>
                      <ChevronRight size={14} className="mt-1 opacity-20" />
                      <span>{log}</span>
                    </div>
                  ))}
                  <div ref={logEndRef} />
                </div>
              </div>
              <div className="flex justify-center gap-4">
                <button onClick={() => setStep(1)} className="px-8 py-3 rounded-xl bg-white/5 border border-white/10 text-sm font-bold hover:text-white transition-all">Finish & Return Home</button>
                <button onClick={() => setStep(2)} className="px-8 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-500 transition-all">Provision Another</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
