import React from 'react';
import { TeachingMode } from '../types';

interface SidebarProps {
  currentMode: TeachingMode;
  onModeSelect: (mode: TeachingMode) => void;
  isOpen: boolean;
  onClose: () => void;
}

// Mapping for Bilingual Labels
const MODE_LABELS: Record<TeachingMode, { sindhi: string; english: string }> = {
  [TeachingMode.GENERAL]: { sindhi: 'عام سکيا', english: 'General Learning' },
  [TeachingMode.LIVE]: { sindhi: 'لائيو ڪلاس', english: 'Live Teaching' },
  [TeachingMode.CODE]: { sindhi: 'ڪوڊنگ ورڪشاپ', english: 'Code Workshop' },
  [TeachingMode.QUIZ]: { sindhi: 'ذهني آزمائش', english: 'Quiz Mode' },
  [TeachingMode.PROJECT]: { sindhi: 'پروجيڪٽ بلڊر', english: 'Project Builder' },
  [TeachingMode.SUMMARY]: { sindhi: 'ڪتاب جو خلاصو', english: 'Book Summarizer' },
  [TeachingMode.TRANSLATION]: { sindhi: 'ترجمو', english: 'Translation Mode' },
};

const Sidebar: React.FC<SidebarProps> = ({ currentMode, onModeSelect, isOpen, onClose }) => {
  const modes = Object.values(TeachingMode);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 right-0 z-30 w-72 bg-white shadow-xl transform transition-transform duration-300 ease-in-out border-l border-gray-200
        md:relative md:translate-x-0 md:border-r md:border-l-0 md:left-0 md:w-64 lg:w-72
        ${isOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
      `}>
        <div className="p-4 h-full flex flex-col">
          {/* Logo and Title Section */}
          <div className="mb-6 flex flex-col items-center justify-center relative pt-2">
            <button onClick={onClose} className="md:hidden absolute -right-2 -top-2 text-gray-400 hover:text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
            
            {/* Updated Logo: Brain/AI Concept */}
            <div className="w-20 h-20 mb-3 rounded-full bg-gradient-to-br from-sindh-blue via-teal-600 to-ajrak-red p-1 shadow-xl transform hover:scale-105 transition-transform duration-300">
               <div className="w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden relative border-4 border-white">
                  {/* Decorative background */}
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-ajrak-red to-transparent"></div>
                  
                  {/* Icon: Brain Circuit */}
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-sindh-blue w-10 h-10 relative z-10">
                    <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
                    <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
                    <path d="M15 13a3 3 0 1 0-6 0" />
                    <circle cx="12" cy="12" r="1" className="fill-ajrak-red text-ajrak-red" />
                  </svg>
               </div>
            </div>

            {/* Updated Title: Full Sindhi and English Names */}
            <h1 className="flex flex-col items-center text-center px-1">
              <span className="text-xl font-bold text-ajrak-red font-sans mb-1 drop-shadow-sm leading-tight" dir="rtl">
                سنڌي اسڪول آف اي آءِ لرننگ
              </span>
              <span className="text-[10px] font-bold text-sindh-blue tracking-widest uppercase">
                Sindhi School of AI Learning
              </span>
            </h1>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto pr-1">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2 text-center md:text-right">
              Teaching Modes
            </div>
            {modes.map((mode) => (
              <button
                key={mode}
                onClick={() => {
                  onModeSelect(mode);
                  if (window.innerWidth < 768) onClose();
                }}
                className={`w-full px-3 py-3 rounded-xl transition-all duration-200 flex items-center gap-3 group relative overflow-hidden
                  ${currentMode === mode 
                    ? 'bg-sindh-light border border-sindh-blue/20 shadow-sm' 
                    : 'hover:bg-gray-50 border border-transparent'
                  }`}
              >
                {/* Active Indicator Bar */}
                {currentMode === mode && (
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-sindh-blue rounded-l-full"></div>
                )}

                {/* Icon */}
                <div className={`flex-shrink-0 p-2 rounded-lg ${currentMode === mode ? 'bg-white shadow-sm' : 'bg-gray-100 group-hover:bg-white'}`}>
                    {getIconForMode(mode)}
                </div>

                {/* Text Labels */}
                <div className="flex flex-col items-end flex-1 text-right">
                    <span className={`text-base font-bold font-sans ${currentMode === mode ? 'text-sindh-blue' : 'text-gray-700'}`} dir="rtl">
                        {MODE_LABELS[mode].sindhi}
                    </span>
                    <span className={`text-[10px] uppercase tracking-wide ${currentMode === mode ? 'text-teal-600' : 'text-gray-400'}`}>
                        {MODE_LABELS[mode].english}
                    </span>
                </div>
              </button>
            ))}
          </nav>

          <div className="pt-4 border-t border-gray-100 mt-2">
            <div className="bg-gradient-to-br from-sindh-blue to-teal-800 rounded-xl p-3 text-white text-center shadow-lg relative overflow-hidden group cursor-default">
              <div className="absolute -right-4 -top-4 w-16 h-16 bg-white opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
              <div className="text-2xl mb-1 relative z-10 transform group-hover:scale-110 transition-transform">👨‍🏫</div>
              <p className="text-sm font-bold opacity-90 relative z-10 font-sans" dir="rtl">استاد اَسنو</p>
              <div className="mt-1 text-[10px] opacity-75 relative z-10 bg-white/10 px-2 py-0.5 rounded-full inline-block uppercase tracking-wider">Digital AI Teacher</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Helper for icons with colors
const getIconForMode = (mode: TeachingMode) => {
  switch (mode) {
    case TeachingMode.GENERAL:
      return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
    case TeachingMode.LIVE:
      return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>;
    case TeachingMode.CODE:
      return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>;
    case TeachingMode.QUIZ:
      return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>;
    case TeachingMode.PROJECT:
      return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-500"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>;
    case TeachingMode.SUMMARY:
      return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pink-600"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>;
    case TeachingMode.TRANSLATION:
      return <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-500"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>;
    default:
      return null;
  }
};

export default Sidebar;