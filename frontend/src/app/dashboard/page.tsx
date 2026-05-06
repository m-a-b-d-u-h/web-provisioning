"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  Cpu, 
  Box, 
  Users, 
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.get("/dashboard"),
      api.get("/device/")
    ]).then(([dashRes, devRes]) => {
      setData(dashRes.data);
      setDevices(devRes.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const stats = [
    { label: "Active OLTs", value: data?.deviceCount || 0, icon: Cpu, color: "text-blue-500" },
    { label: "Online ONUs", value: data?.ONUCount || 0, icon: Users, color: "text-emerald-500" },
    { label: "Partner Accounts", value: data?.resellerCount || 0, icon: Box, color: "text-purple-500" },
    { label: "System Users", value: data?.userCount || 0, icon: Users, color: "text-cyan-500" },
  ];

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-white">System <span className="text-blue-500">Overview</span></h1>
          <p className="text-neutral-500 mt-1 font-medium">Real-time status of your hardware and network infrastructure.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-bold text-xs">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          ALL SYSTEMS NOMINAL
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white/[0.03] border border-white/10 rounded-[32px] p-7 group hover:bg-white/[0.05] transition-all relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-6">
              <div className={cn("p-4 rounded-2xl bg-white/5 group-hover:scale-110 transition-transform", stat.color)}>
                <stat.icon size={28} />
              </div>
            </div>
            <p className="text-sm font-bold text-neutral-500 uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-4xl font-black mt-2 text-white">
              {loading ? "..." : stat.value}
            </h3>
            <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-blue-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 bg-white/[0.03] border border-white/10 rounded-[40px] p-10 relative overflow-hidden min-h-[450px]">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Zap className="text-blue-500" />
              Recent Devices
            </h3>
          </div>
         
          {loading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => (
                <div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {devices.slice(0, 5).map((d) => (
                <div key={d.id} className="flex items-center gap-4 group">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-500">
                    <Cpu size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-sm text-white">{d.name}</p>
                      <span className="text-[10px] text-neutral-700">{d.ip}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[40px] p-8 text-white relative overflow-hidden group">
            <div className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10 group-hover:scale-110 transition-transform">
              <Users size={128} />
            </div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-70">Total Subscribers</h4>
            <p className="text-4xl font-black mt-2">{data?.ONUCount || 0}</p>
            <p className="text-xs mt-4 opacity-60 font-medium">Across all reseller accounts</p>
          </div>
        </div>
      </div>
    </div>
  );
}
