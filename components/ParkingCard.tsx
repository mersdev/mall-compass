
import React from 'react';
import { ParkingSession } from '../types';
import { MapPin, Navigation, Clock, CarFront, ArrowUpCircle, Map, CheckCircle2 } from 'lucide-react';
import { Button } from './Button';

interface ParkingCardProps {
  session: ParkingSession;
  onDelete: () => void;
}

export const ParkingCard: React.FC<ParkingCardProps> = ({ session, onDelete }) => {
  const dateStr = new Date(session.timestamp).toLocaleString(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
  });

  return (
    <div className="w-full space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Main Glass Panel */}
      <div className="relative rounded-2xl border border-white/10 bg-[#121212] overflow-hidden shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]">
        
        {/* Ambient Glow Top */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
        
        {/* Header Bar */}
        <div className="relative p-5 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
          <div className="flex items-center gap-3 text-lux-muted">
            <div className="p-1.5 rounded-full bg-white/5 border border-white/10">
               <Clock className="w-3 h-3" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">{dateStr}</span>
          </div>
          <div className="flex items-center gap-2 text-lux-accent text-[10px] font-bold uppercase tracking-widest">
             <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lux-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-lux-accent"></span>
              </span>
              Active
          </div>
        </div>

        {/* Main Info Area */}
        <div className="p-6 relative z-10">
           {/* Location Title Row */}
          <div className="flex items-start justify-between mb-8">
            <div className="space-y-1">
              <div className="text-lux-muted text-xs uppercase tracking-widest font-light mb-1">Location Detected</div>
              <h2 className="text-4xl font-light text-white tracking-tight">
                {session.isAnalyzing ? (
                   <span className="animate-pulse text-white/50">Scanning...</span>
                ) : (
                   <>Floor <span className="font-medium">{session.analysis?.floor || '-'}</span></>
                )}
              </h2>
              <div className="flex items-center gap-3 mt-2">
                <span className="px-3 py-1 bg-lux-accent/10 text-lux-accent text-xs border border-lux-accent/20 rounded-full tracking-wide font-medium backdrop-blur-md">
                  ZONE {session.analysis?.zone || '...'}
                </span>
                {session.manualLocation && (
                   <span className="text-xs text-lux-muted tracking-wide font-light border-l border-white/10 pl-3">
                     BAY {session.manualLocation}
                   </span>
                )}
              </div>
            </div>
            
            {/* Image Thumbnail with Glow */}
            <div className="group relative h-20 w-20 rounded-xl overflow-hidden border border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.05)]">
              {session.image ? (
                <img 
                  src={session.image} 
                  alt="Spot" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-white/5 text-white/20">
                   <CarFront className="w-8 h-8 stroke-1" />
                </div>
              )}
            </div>
          </div>

          {/* AI Analysis Section */}
          {session.isAnalyzing ? (
            <div className="py-10 text-center space-y-4 border-t border-white/5">
              <div className="w-8 h-8 border-2 border-lux-accent border-t-transparent rounded-full animate-spin mx-auto opacity-80" />
              <p className="text-xs text-lux-muted uppercase tracking-widest">Consulting Intelligence...</p>
            </div>
          ) : session.analysis ? (
            <div className="space-y-4">
              {/* Description */}
              <div className="p-4 rounded-lg bg-white/5 border border-white/5 text-sm text-gray-300 font-light leading-relaxed">
                <span className="text-lux-accent mr-2">●</span>
                {session.analysis.description}
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#0a0a0a] rounded-lg p-4 border border-white/5 hover:border-lux-accent/30 transition-colors duration-300 group">
                  <div className="text-lux-accent mb-2 group-hover:scale-110 transition-transform origin-left">
                     <Navigation className="w-5 h-5 stroke-1" />
                  </div>
                  <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Nearest Lift</p>
                  <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">
                    {session.analysis.nearestLift}
                  </p>
                </div>

                <div className="bg-[#0a0a0a] rounded-lg p-4 border border-white/5 hover:border-lux-accent/30 transition-colors duration-300 group">
                  <div className="text-blue-400 mb-2 group-hover:scale-110 transition-transform origin-left">
                     <MapPin className="w-5 h-5 stroke-1" />
                  </div>
                  <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Landmark</p>
                  <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">
                    {session.analysis.nearestShops.slice(0, 1).join('')}
                  </p>
                </div>
              </div>
            </div>
          ) : (
             <div className="p-4 bg-amber-900/20 text-amber-200/80 rounded-lg text-xs border border-amber-900/30 tracking-wide">
                Offline Mode. Location saved locally.
             </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/5 grid grid-cols-2 gap-4 bg-black/40 backdrop-blur-sm">
           <Button variant="outline" size="md" className="w-full rounded" onClick={() => {}}>
              <Map className="w-4 h-4 mr-2" />
              NAVIGATE
           </Button>
           <Button variant="destructive" size="md" className="w-full rounded" onClick={onDelete}>
              END SESSION
           </Button>
        </div>
      </div>
    </div>
  );
};