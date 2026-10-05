import React from 'react';
import { VERIFIED_COLLECTIONS } from '../data/traditionsData';
import { ExternalLink, ArrowRight, ShieldCheck, ArrowLeft, Mail, MapPin } from 'lucide-react';

interface ArchivesViewProps {
  onNavigate: (path: string) => void;
  isDark: boolean;
}

export const ArchivesView: React.FC<ArchivesViewProps> = ({ onNavigate, isDark }) => {
  return (
    <div className="w-full py-12 md:py-16">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 space-y-12">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('/')}
            type="button"
            className={`inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors group cursor-pointer ${
              isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
            }`}
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
            <span>&larr; Back to Map</span>
          </button>

          <span
            className={`px-3 py-1 rounded text-xs font-mono font-semibold uppercase tracking-wider ${
              isDark
                ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
            }`}
          >
            Verified Living Archives
          </span>
        </div>

        {/* Section Header */}
        <div className="max-w-3xl">
          <div
            className={`flex items-center gap-2 text-xs uppercase tracking-widest font-bold mb-2 ${
              isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
            }`}
          >
            <ShieldCheck size={18} />
            <span>Artisan Governance & GI Protection Registry</span>
          </div>
          <h1
            className={`font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight ${
              isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
            }`}
          >
            Explore Verified Living Archives
          </h1>
          <p className="text-sm sm:text-base text-current/80 mt-3 leading-relaxed">
            Direct artisan-governed cooperatives, academies, and national guilds safeguarding authenticated Geographical Indication (GI)
            registries, lineage transmission, and fair-yield sovereign protections.
          </p>
        </div>

        {/* 3-Column Card Grid using Stitch Styling */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {VERIFIED_COLLECTIONS.map((col) => (
            <article
              key={col.id}
              className={`rounded-2xl border shadow-sm p-6 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1 ${
                isDark
                  ? 'bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50 shadow-[0_4px_24px_rgba(0,0,0,0.5)]'
                  : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40 shadow-sm'
              }`}
            >
              <div>
                {/* Banner Image Mat */}
                <div
                  className={`w-full h-48 rounded-xl overflow-hidden mb-5 relative border ${
                    isDark ? 'border-[#2C2621] bg-[#141210]' : 'border-[#E0D7C7] bg-[#F2ECE1]'
                  }`}
                >
                  <img
                    src={col.bannerImage}
                    alt={col.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  {col.giReg && (
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded text-xs font-mono font-semibold tracking-wider shadow-md backdrop-blur-md border ${
                        isDark
                          ? 'bg-[#0D0C0B]/90 text-[#EBB146] border-[#EBB146]/40'
                          : 'bg-[#FAF6EE]/95 text-[#B33925] border-[#B33925]/30'
                      }`}
                    >
                      {col.giReg}
                    </span>
                  )}
                </div>

                {/* Text details */}
                <div className="flex flex-wrap items-center justify-between text-xs text-current/70 uppercase tracking-wider mb-1.5 gap-2">
                  {col.location && (
                    <span className="inline-flex items-center gap-1 font-medium">
                      <MapPin size={12} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
                      {col.location}
                    </span>
                  )}
                  {col.focus && (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-current/5 border border-current/10 normal-case">
                      {col.focus}
                    </span>
                  )}
                </div>

                <h2
                  className={`font-serif text-2xl font-normal mt-1 ${
                    isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                  }`}
                >
                  {col.name}
                </h2>
                <p
                  className={`text-xs uppercase tracking-wider font-semibold mb-3 ${
                    isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                  }`}
                >
                  {col.subtext}
                </p>

                <p className="text-sm text-current/80 leading-relaxed mb-4">
                  {col.description}
                </p>

                {col.contact && (
                  <div className="flex items-center gap-1.5 text-xs text-current/75 mb-4">
                    <Mail size={13} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
                    <span className="font-mono">{col.contact}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-current/10 flex flex-col sm:flex-row items-center justify-between gap-3 mt-2">
                {col.traditionKey ? (
                  <button
                    onClick={() => onNavigate(`/tradition/${col.traditionKey}`)}
                    type="button"
                    className={`w-full sm:w-auto text-xs uppercase tracking-wider font-semibold hover:underline flex items-center justify-center sm:justify-start gap-1 cursor-pointer ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  >
                    <span>View Tradition Page</span>
                    <ArrowRight size={13} />
                  </button>
                ) : (
                  <button
                    onClick={() => onNavigate('/')}
                    type="button"
                    className={`w-full sm:w-auto text-xs uppercase tracking-wider font-semibold hover:underline flex items-center justify-center sm:justify-start gap-1 cursor-pointer ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  >
                    <span>Explore Traditions</span>
                    <ArrowRight size={13} />
                  </button>
                )}

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <a
                    href={col.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full sm:w-auto px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer ${
                      isDark
                        ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                        : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
                    }`}
                  >
                    <span>Official Website</span>
                    <ExternalLink size={13} />
                  </a>

                  {col.secondaryUrl && (
                    <a
                      href={col.secondaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Secondary Portal"
                      className={`px-3 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1 border cursor-pointer ${
                        isDark
                          ? 'border-[#EBB146]/40 text-[#EBB146] hover:bg-[#EBB146]/10'
                          : 'border-[#B33925]/40 text-[#B33925] hover:bg-[#B33925]/10'
                      }`}
                    >
                      <span>TRIFED</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
