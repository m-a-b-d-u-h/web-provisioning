"use client";

import { useEffect, useState } from "react";
import { 
  Users, 
  User,
  Plus, 
  Search, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Key, 
  Shield, 
  X,
  Mail,
  Lock,
  Tag
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/api";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [resellers, setResellers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    roles: "Technicians",
    reseller_id: ""
  });

  useEffect(() => {
    fetchUsers();
    fetchResellers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/user/");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchResellers = async () => {
    try {
      const res = await api.get("/reseller/");
      setResellers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentUser) {
        const updateData = { ...formData };
        delete (updateData as any).password; // Don't send password in update
        await api.put(`/user/${currentUser.id}`, updateData);
      } else {
        await api.post("/user/", formData);
      }
      fetchUsers();
      setShowModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/user/${id}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetPassword = async (user: any) => {
    const newPassword = prompt(`Enter new password for ${user.name}:`);
    if (!newPassword) return;
    const confirmPassword = prompt("Confirm new password:");
    if (newPassword !== confirmPassword) {
      alert("Passwords don't match!");
      return;
    }
    try {
      await api.post(`/user/${user.id}/reset-password`, {
        password: newPassword,
        confirm_password: confirmPassword
      });
      alert("Password reset successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to reset password");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
          <p className="text-neutral-500 mt-1">Control access for administrators and technicians.</p>
        </div>
        <button 
          onClick={() => { 
            setCurrentUser(null); 
            setFormData({ name: "", email: "", password: "", roles: "Technicians", reseller_id: resellers[0]?.id || "" }); 
            setShowModal(true); 
          }}
          className="flex items-center justify-center rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create System User
        </button>
      </div>

      <div className="bg-white/[0.03] border border-white/10 rounded-[32px] overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
            <input 
              type="text" 
              placeholder="Search by name or email..."
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-sm focus:outline-none focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase font-bold text-neutral-500 tracking-widest">
                <th className="px-8 py-5">Full Name</th>
                <th className="px-8 py-5">Role</th>
                <th className="px-8 py-5">Partner / Reseller</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={4} className="px-8 py-6"><div className="h-6 bg-white/5 rounded-lg w-full" /></td>
                  </tr>
                ))
              ) : users.map((u) => (
                <tr key={u.id} className="group hover:bg-white/[0.02] transition-all">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600/20 to-cyan-500/20 flex items-center justify-center text-blue-500 font-bold border border-blue-500/20">
                        {u.name[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-white">{u.name}</p>
                        <p className="text-xs text-neutral-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                      (typeof u.roles === 'string' ? u.roles : u.roles?.name) === "Admin" ? "bg-red-500/10 text-red-500 border-red-500/20" :
                      (typeof u.roles === 'string' ? u.roles : u.roles?.name) === "Support" ? "bg-blue-500/10 text-blue-500 border-blue-500/20" :
                      "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                    }`}>
                      {typeof u.roles === 'string' ? u.roles : u.roles?.name || "User"}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-sm text-neutral-400">
                    {u.reseller?.name || resellers.find(r => r.id === u.reseller_id)?.name || "System"}
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => { 
                          setCurrentUser(u); 
                          setFormData({ 
                            name: u.name, 
                            email: u.email, 
                            password: "", 
                            roles: u.roles, 
                            reseller_id: u.reseller_id || "" 
                          }); 
                          setShowModal(true); 
                        }}
                        className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-neutral-400 hover:text-white transition-all"
                      >
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleResetPassword(u)} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-neutral-400 hover:text-blue-500 transition-all">
                         <Key size={16} />
                       </button>
                      <button 
                        onClick={() => handleDelete(u.id)}
                        className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
              className="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-[40px] p-10 shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold">{currentUser ? "Edit User" : "Create New User"}</h3>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-500 transition-all"><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 group-focus-within:text-blue-500" />
                    <input 
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 group-focus-within:text-blue-500" />
                    <input 
                      required
                      type="email"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                {!currentUser && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Password</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 group-focus-within:text-blue-500" />
                      <input 
                        required
                        type="password"
                        value={formData.password}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">System Role</label>
                    <select 
                      value={formData.roles}
                      onChange={e => setFormData({ ...formData, roles: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 px-4 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
                    >
                      <option value="Admin" className="bg-[#0a0a0a]">Admin</option>
                      <option value="Support" className="bg-[#0a0a0a]">Support</option>
                      <option value="Technicians" className="bg-[#0a0a0a]">Technician</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-neutral-500 ml-1">Partner</label>
                    <select 
                      value={formData.reseller_id}
                      onChange={e => setFormData({ ...formData, reseller_id: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 px-4 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
                    >
                      {resellers.map(r => (
                        <option key={r.id} value={r.id} className="bg-[#0a0a0a]">{r.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2 mt-4">
                  {currentUser ? "Update User Profile" : "Create System Account"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
