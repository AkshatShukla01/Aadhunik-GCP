import React from 'react';
import { Lock } from 'lucide-react';

export default function AdminLogin({
  loginUser,
  setLoginUser,
  loginPass,
  setLoginPass,
  loginError,
  handleAdminLogin,
}) {
  return (
    <main className="max-w-md mx-auto my-16 px-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-[0_12px_36px_rgba(15,23,42,0.08)]">
        <div className="w-12 h-12 rounded-xl bg-[#0F1111] text-white flex items-center justify-center mb-4">
          <Lock className="w-5 h-5 text-[#00A8E1]" />
        </div>
        <h2 className="text-xl font-black text-slate-950 tracking-tight">
          Admin Operations Login
        </h2>
        <p className="text-xs text-slate-600 mt-1">
          Sign in to manage Incoming Requests, Site Progress, and Physical Bill Generation.
        </p>

        <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Admin Username
            </label>
            <input
              type="text"
              required
              value={loginUser}
              onChange={(e) => setLoginUser(e.target.value)}
              placeholder="admin"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-950 focus:outline-[#007185]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-950 focus:outline-[#007185]"
            />
          </div>

          {loginError && (
            <div className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
              {loginError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-[#007185] hover:bg-[#005a6a] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition"
          >
            Sign In to Admin Portal
          </button>
          <div className="text-[11px] text-center text-slate-500 pt-1">
            Default credentials: <span className="font-mono font-bold text-slate-800">admin</span> /{' '}
            <span className="font-mono font-bold text-slate-800">aadhunik@2026</span>
          </div>
        </form>
      </div>
    </main>
  );
}
