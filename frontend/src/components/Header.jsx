import React from 'react';
import { Layers, FileText, LogOut, Sparkles } from 'lucide-react';
import mediaAssets from '../config/mediaAssets.yaml';

export default function Header({
  activeTab,
  setActiveTab,
  pendingEnquiriesCount,
  isAdminAuthenticated,
  isAdminRoute,
  onLogout,
}) {
  const showAdminNav = isAdminAuthenticated && isAdminRoute;

  return (
    <header className="no-print sticky top-0 z-50 bg-white border-b border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => setActiveTab('home')}
        >
          <img
            src={mediaAssets.media_assets.aadhunik_logo}
            alt="Aadhunik Water Care Services"
            className="w-11 h-11 object-contain"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-[#0F1111]">
                AADHUNIK WATER
              </span>
              <span className="text-xs font-bold text-[#007185] px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 uppercase tracking-wider">
                Care
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider block">
              Water Care Services • Indore (M.P.)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {!showAdminNav ? (
            <div className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100/80 border border-sky-200 text-[#007185] text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-[#007185]" />
              <span>8-Stage Certified Mechanized Decontamination • साफ़ जल, सुरक्षित कल</span>
            </div>
          ) : (
            <>
              <button
                onClick={() => setActiveTab('home')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'home'
                    ? 'bg-[#0F1111] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                Public Portal
              </button>
              <button
                onClick={() => setActiveTab('kanban')}
                className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all relative ${
                  activeTab === 'kanban'
                    ? 'bg-[#0F1111] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Site Progress
                {pendingEnquiriesCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-black">
                    {pendingEnquiriesCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('bill')}
                className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeTab === 'bill'
                    ? 'bg-[#007185] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Admin Bill ERP
              </button>
              <button
                onClick={onLogout}
                title="Logout Admin"
                className="p-2 rounded-full text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}