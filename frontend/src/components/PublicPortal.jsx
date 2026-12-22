import React from 'react';
import {
  Sparkles,
  ArrowUpRight,
  PhoneCall,
  CheckCircle2,
  Award,
  Star,
  CheckCircle,
} from 'lucide-react';
import mediaAssets from '../config/mediaAssets.yaml';

const FALLBACK_REVIEWS = [
  { name: 'Rajeshwar Sharma', entity: 'Commercial Complex, Vijay Nagar', rating: '5.0 ★', date: 'Oct 2026', text: 'Zero chemical smell and crystal-clear overhead & underground tanks. Their 150-bar pressure machine removed 5 years of scaling.' },
  { name: 'Dr. Meenakshi Patidar', entity: 'Healthcare Clinic, Palasia', rating: '5.0 ★', date: 'Oct 2026', text: 'Very disciplined staff in uniform. Used UV radiator and KMnO₄ mineral shield instead of harsh bleaching powder.' },
  { name: 'Vikramaditya Joshi', entity: 'Residential Society, Saket Nagar', rating: '4.5 ★', date: 'Sep 2026', text: 'Cleaned 4 large RCC sumps in a single afternoon. Punctual arrival from Juni Indore team and neat billing.' },
  { name: 'Estate Operations Team', entity: 'Educational Campus, Indore', rating: '5.0 ★', date: 'Nov 2026', text: 'Complete 8-stage protocol followed strictly with full vacuum sludge extraction. Highly dependable institutional partner.' },
  { name: 'Rajeshwar Sharma', entity: 'Commercial Complex, Vijay Nagar', rating: '5.0 ★', date: 'Oct 2026', text: 'Zero chemical smell and crystal-clear overhead & underground tanks. Their 150-bar pressure machine removed 5 years of scaling.' },
  { name: 'Dr. Meenakshi Patidar', entity: 'Healthcare Clinic, Palasia', rating: '5.0 ★', date: 'Oct 2026', text: 'Very disciplined staff in uniform. Used UV radiator and KMnO₄ mineral shield instead of harsh bleaching powder.' },
];

export default function PublicPortal({
  liveGoogleReviews,
  todayIso,
  enqName, setEnqName,
  enqPhone, setEnqPhone,
  enqEmail, setEnqEmail,
  enqAddress, setEnqAddress,
  enqCategory, setEnqCategory,
  enqTankCountInput, setEnqTankCountInput,
  enqTanks, setEnqTanks,
  enqDate, setEnqDate,
  enqSubmitted, setEnqSubmitted,
  enqErrors, setEnqErrors,
  isSubmittingEnquiry,
  handleEnquirySubmit,
  handleTankCountInputChange,
  handleTankCountInputBlur,
  updateTankField,
}) {
  return (
    <main className="space-y-20 pb-20">
      <section className="bg-gradient-to-b from-sky-50/60 via-white to-white pt-12 pb-16 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100/80 border border-sky-200 text-[#007185] text-xs font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-[#007185]" />
                <span>8-Stage Certified Mechanized Decontamination • साफ़ जल, सुरक्षित कल</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black text-[#0F1111] tracking-tight leading-[1.08]">
                Pure, Laboratory-Grade Water for Your Entire Facility.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl font-normal">
                Experience Central India’s premier mechanized tank cleaning system. Powered by 150+ bar rotary water jetting, industrial sludge vacuum extraction, and active oxygenating KMnO₄ bio-mineral coating.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="#enquiry-form"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#007185] hover:bg-[#005a6a] text-white text-sm font-bold shadow-[0_4px_16px_rgba(0,113,133,0.3)] transition"
                >
                  Book Tank Cleaning Now <ArrowUpRight className="w-4 h-4" />
                </a>
                <a
                  href="tel:+919993096959"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-w-[235px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-bold border border-slate-300 transition"
                >
                  <PhoneCall className="w-4 h-4 text-[#007185]" /> Call Us
                </a>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-700 font-semibold">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Zero Chemical Odor
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> UV-C Radiator Disinfection
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 4.9/5 Google Rated
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.15)] border-4 border-white bg-slate-900 select-none">
                <video
                  src={mediaAssets.media_assets.web_video}
                  poster={mediaAssets.media_assets.web_image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-[460px] object-cover pointer-events-none"
                />
                <div className="absolute top-5 left-5 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-3 pointer-events-none">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <Award className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-900 leading-tight">ISO-Standard Protocol</div>
                    <div className="text-[10px] text-slate-600 font-medium">Active Bio-Oxidizing Shield</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Clients Marquee */}
      <section className="bg-slate-50 py-12 border-y border-slate-200/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-6 flex items-center justify-between">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Trusted By Central India’s Premier Institutions
          </h4>
          <span className="text-xs font-semibold text-[#007185]">Hover to pause</span>
        </div>

        <div className="relative overflow-hidden py-2">
          <div className="animate-marquee flex gap-6">
            {[
              { name: 'Phoenix Citadel Mall', city: 'Indore, M.P.', scope: 'Mega Retail Sump Purification (100,000+ L)', image: mediaAssets.media_assets.clients.phoenix_mall_image },
              { name: 'Brilliant Convention Centre & Group', city: 'Vijay Nagar, Indore', scope: '5-Star Potable Reservoir Care', image: mediaAssets.media_assets.clients.brilliant_convention_image },
              { name: 'Shri Vaishnav Group of Institutions', city: 'Indore, M.P.', scope: 'Campus-wide Overhead & Underground Tanks', image: mediaAssets.media_assets.clients.vaishnav_image },
              { name: 'Phoenix Citadel Mall', city: 'Indore, M.P.', scope: 'Mega Retail Sump Purification (100,000+ L)', image: mediaAssets.media_assets.clients.phoenix_mall_image },
              { name: 'Brilliant Convention Centre & Group', city: 'Vijay Nagar, Indore', scope: '5-Star Potable Reservoir Care', image: mediaAssets.media_assets.clients.brilliant_convention_image },
              { name: 'Shri Vaishnav Group of Institutions', city: 'Indore, M.P.', scope: 'Campus-wide Overhead & Underground Tanks', image: mediaAssets.media_assets.clients.vaishnav_image },
            ].map((item, idx) => (
              <div key={idx} className="w-[440px] flex-shrink-0 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-5">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-28 h-28 rounded-xl object-cover border border-sky-100 flex-shrink-0"
                />
                <div className="overflow-hidden space-y-1">
                  <div className="text-sm font-bold text-slate-900 truncate">{item.name}</div>
                  <div className="text-xs text-slate-600 font-medium">{item.city}</div>
                  <div className="text-xs text-sky-800 font-semibold line-clamp-2 pt-0.5">{item.scope}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section
        id="about-us"
        aria-labelledby="about-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6"
      >
      <div className="bg-gradient-to-br from-sky-50/80 via-white to-slate-50 rounded-3xl border border-slate-200/90 p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#007185] bg-sky-100/80 px-3 py-1 rounded-full border border-sky-200">
                About Aadhunik Water Care • Est. 2014
              </span>
              <h2
                id="about-heading"
                className="text-2xl sm:text-4xl font-black text-[#0F1111] tracking-tight leading-tight"
              >
                A Decade of Trust, Now Expanding Door-to-Door Across Every Indore Home.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Founded in <strong>2014</strong> in Juni Indore, <strong>Aadhunik Water Care Services</strong> has spent over a decade setting the benchmark for scientific, mechanized water tank cleaning. Over the years, we have earned the trust of Indore’s most prestigious commercial and educational entities—including <strong>Phoenix Citadel Mall</strong>, <strong>Brilliant Convention Centre &amp; Group</strong>, and <strong>Shri Vaishnav Group of Institutions</strong>.
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Building on that institutional trust, we are now expanding <strong>door-to-door across Indore</strong>—bringing the exact same 150+ bar pressure jetting, vacuum sludge extraction, and UV-C sterilization directly to residential villas, apartments, and households. Our mission is simple: <strong>make every home in Indore truly hygiene-oriented</strong>, one clean tank at a time.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
                <div className="text-3xl font-black text-[#007185]">2014</div>
                <div className="text-xs font-bold text-slate-900">Year Established</div>
                <div className="text-[11px] text-slate-500">Serving Indore for 12+ years</div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
                <div className="text-3xl font-black text-[#0F1111]">8-Stage</div>
                <div className="text-xs font-bold text-slate-900">Hygienic Protocol</div>
                <div className="text-[11px] text-slate-500">Zero harsh chemical odor</div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
                <div className="text-2xl font-black text-emerald-700">Trusted</div>
                <div className="text-xs font-bold text-slate-900">By Indore’s Best</div>
                <div className="text-[11px] text-slate-500">Malls, hotels &amp; campuses</div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-1">
                <div className="text-2xl font-black text-[#007185]">Door-to-Door</div>
                <div className="text-xs font-bold text-slate-900">Home Hygiene Drive</div>
                <div className="text-[11px] text-slate-500">Across all Indore colonies</div>
              </div>
            </div>
          </div>
        </section>

      {/* 8-Stage Scientific Purification Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#007185] bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
            Zero Chemical Formulation
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0F1111] tracking-tight mt-2">
            8-Stage Scientific Purification Workflow
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { stage: 'Stage 1', title: 'Exterior Surroundings Wash', desc: 'High-pressure jetting cleans outer manhole lids and surrounding areas to stop debris ingress.' },
            { stage: 'Stage 2', title: 'Mechanized Dewatering', desc: 'High-discharge submersible pumps evacuate stagnant contaminated water cleanly.' },
            { stage: 'Stage 3', title: 'Industrial Vacuum Sludge Removal', desc: 'Suction extraction draws out settled floor mud, sediment, and silt without dispersion.' },
            { stage: 'Stage 4', title: '150+ Bar Rotary Jet Descaling', desc: 'Removes stubborn algae, calcification, and biofilm from walls and ceilings.' },
            { stage: 'Stage 5', title: 'Eco-Friendly Bio-Sanitization', desc: 'Food-grade organic sanitizing wash neutralizes hidden microscopic colonies.' },
            { stage: 'Stage 6', title: 'Active Bio-Oxidizing Mineral Shield', desc: 'Proprietary KMnO₄ oxygenating mineral coat sterilizes persistent anaerobic pathogens.' },
            { stage: 'Stage 7', title: 'Anti-Fungal Protective Sealing', desc: 'Seals porous cemented/RCC tank surfaces to prevent micro-fissuring and regrowth.' },
            { stage: 'Stage 8', title: 'Germicidal UV-C Sterilization', desc: 'High-intensity UV radiation neutralizes suspended bacteria, leaving the tank refill-ready.' },
          ].map((s, i) => (
            <div key={i} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:shadow-md transition-all">
              <div className="text-[11px] font-mono font-bold text-[#007185] mb-1">{s.stage}</div>
              <h4 className="text-sm font-bold text-slate-950">{s.title}</h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Customer Ratings Marquee */}
      <section className="bg-slate-50 py-14 border-y border-slate-200/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Google Verified Feedback
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-[#0F1111] tracking-tight mt-1.5">
              Authenticated 4.5★ & 5.0★ Client Ratings
            </h3>
          </div>
          <span className="text-xs font-semibold text-[#007185]">Hover to pause</span>
        </div>

        <div className="relative overflow-hidden py-2">
          <div className="animate-marquee flex gap-6">
            {(liveGoogleReviews.length > 0
              ? [...liveGoogleReviews, ...liveGoogleReviews]
              : FALLBACK_REVIEWS
            ).map((rev, idx) => (
              <div key={idx} className="w-[360px] flex-shrink-0 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {rev.rating}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">{rev.date}</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">“{rev.text}”</p>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-950">{rev.name}</div>
                  <div className="text-[11px] text-slate-500">{rev.entity}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Public Customer Enquiry Form */}
      <section id="enquiry-form" className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-[0_12px_40px_rgba(15,23,42,0.07)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-4 bg-[#0F1111] text-white p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="text-[11px] font-mono font-bold text-[#00A8E1] uppercase tracking-widest">
                Direct WhatsApp & ERP Dispatch
              </span>
              <h3 className="text-2xl font-black tracking-tight leading-snug">
                Book Your Tank Sanitation Visit
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Specify your exact number of tanks and individual capacities. Your request is dispatched via WhatsApp and queued for rapid confirmation.
              </p>
            </div>

            <div className="space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-5">
              <div>
                <span className="text-slate-400 block text-[11px]">Email</span>
                <span className="font-bold text-white text-sm">aadhunikwater@gmail.com</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Registered Office</span>
                <span className="font-semibold text-white">83/2, Raoji Bazar, Juni Indore, INDORE (M.P) - 452007</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 p-8">
            {enqSubmitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-8">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-black text-slate-950">Enquiry Submitted!</h4>
                <p className="text-xs text-slate-600 max-w-sm">
                  Your request has been sent to WhatsApp and placed in the admin verification queue.
                </p>
                <button
                  type="button"
                  onClick={() => setEnqSubmitted(false)}
                  className="mt-2 px-5 py-2 rounded-full bg-[#007185] text-white text-xs font-bold hover:bg-[#005a6a]"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Institution Name/ Full Name *</label>
                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={enqName}
                      onChange={(e) => { setEnqName(e.target.value); if (enqErrors.name) setEnqErrors({ ...enqErrors, name: '' }); }}
                      placeholder="e.g. XYZ Apartment"
                      className={`w-full px-3.5 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.name ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                    />
                    {enqErrors.name && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      maxLength={14}
                      value={enqPhone}
                      onChange={(e) => { setEnqPhone(e.target.value); if (enqErrors.phone) setEnqErrors({ ...enqErrors, phone: '' }); }}
                      placeholder="98XXXXXXXX"
                      className={`w-full px-3.5 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.phone ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                    />
                    {enqErrors.phone && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Email (For Bill Receipt)</label>
                    <input
                      type="email"
                      value={enqEmail}
                      onChange={(e) => { setEnqEmail(e.target.value); if (enqErrors.email) setEnqErrors({ ...enqErrors, email: '' }); }}
                      placeholder="client@email.com"
                      className={`w-full px-3.5 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.email ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                    />
                    {enqErrors.email && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.email}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Site Address *</label>
                  <input
                    type="text"
                    required
                    maxLength={300}
                    value={enqAddress}
                    onChange={(e) => { setEnqAddress(e.target.value); if (enqErrors.address) setEnqErrors({ ...enqErrors, address: '' }); }}
                    placeholder="House/Plot No., Colony, Area, Indore"
                    className={`w-full px-3.5 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.address ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                  />
                  {enqErrors.address && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.address}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Property Category</label>
                    <select
                      value={enqCategory}
                      onChange={(e) => setEnqCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-950 bg-white focus:outline-[#007185]"
                    >
                      <option value="Residential / Villa">Residential / Villa</option>
                      <option value="Housing Society / Apartment">Housing Society</option>
                      <option value="Commercial / Mall / Hotel">Commercial / Hotel</option>
                      <option value="Hospital / Educational Campus">Hospital / Campus</option>
                      <option value="Industrial Plant">Industrial Plant</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Number of Tanks *</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      required
                      value={enqTankCountInput}
                      onChange={(e) => {
                        handleTankCountInputChange(e.target.value, setEnqTankCountInput, enqTanks, setEnqTanks, 'PVC');
                        if (enqErrors.tankCount) setEnqErrors({ ...enqErrors, tankCount: '' });
                      }}
                      onBlur={(e) => handleTankCountInputBlur(e.target.value, setEnqTankCountInput, enqTanks, setEnqTanks, 'PVC')}
                      className={`w-full px-3 py-2 rounded-lg border text-xs font-bold text-slate-950 focus:outline-[#007185] ${enqErrors.tankCount ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                    />
                    {enqErrors.tankCount && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.tankCount}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">Preferred Date</label>
                    <input
                      type="date"
                      min={todayIso}
                      value={enqDate}
                      onChange={(e) => { setEnqDate(e.target.value); if (enqErrors.date) setEnqErrors({ ...enqErrors, date: '' }); }}
                      className={`w-full px-3 py-2 rounded-lg border text-xs text-slate-950 focus:outline-[#007185] ${enqErrors.date ? 'border-red-500 bg-red-50/30' : 'border-slate-300'}`}
                    />
                    {enqErrors.date && <p className="text-[10px] font-semibold text-red-600 mt-1">{enqErrors.date}</p>}
                  </div>
                </div>

                <div className={`bg-slate-50 p-3.5 rounded-xl border space-y-2.5 ${enqErrors.tanks ? 'border-red-400' : 'border-slate-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      Specify Tank Type & Size for Each Tank ({enqTanks.length} {enqTanks.length === 1 ? 'Tank' : 'Tanks'})
                    </span>
                    {enqErrors.tanks && <span className="text-[10px] font-semibold text-red-600">{enqErrors.tanks}</span>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-44 overflow-y-auto pr-1">
                    {enqTanks.map((tk, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 bg-white p-2 rounded-lg border border-slate-200">
                        <span className="text-[11px] font-black text-slate-700 w-7">#{idx + 1}</span>
                        <select
                          value={tk.type}
                          onChange={(e) => updateTankField(enqTanks, setEnqTanks, idx, 'type', e.target.value)}
                          className="text-[11px] font-semibold border border-slate-300 rounded px-1.5 py-1 bg-white text-slate-900"
                        >
                          <option value="PVC">PVC</option>
                          <option value="RCC">RCC</option>
                        </select>
                        <input
                          type="text"
                          required
                          value={tk.size}
                          onChange={(e) => {
                            updateTankField(enqTanks, setEnqTanks, idx, 'size', e.target.value);
                            if (enqErrors.tanks) setEnqErrors({ ...enqErrors, tanks: '' });
                          }}
                          placeholder="Size (e.g. 5000 Ltr.)"
                          className="flex-1 min-w-0 text-[11px] border border-slate-300 rounded px-2 py-1 text-slate-950 focus:outline-[#007185]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingEnquiry}
                  className={`w-full py-3 rounded-full text-white text-xs font-bold uppercase tracking-wider shadow-sm transition ${
                    isSubmittingEnquiry
                      ? 'bg-slate-400 cursor-not-allowed'
                      : 'bg-[#007185] hover:bg-[#005a6a]'
                  }`}
                >
                  {isSubmittingEnquiry ? 'Submitting Request...' : 'Send Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
