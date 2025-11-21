
import React, { useState, useEffect, useRef } from 'react';
import { Camera, Car, Map, History, Loader2, Keyboard, X, Sparkles, ArrowRight, ChevronRight } from 'lucide-react';
import { ParkingSession } from './types';
import { saveSession, getSession, clearSession, compressImage } from './services/storageService';
import { analyzeParkingLocation } from './services/geminiService';
import { Button } from './components/Button';
import { ParkingCard } from './components/ParkingCard';
import { EXAMPLE_LOCATIONS } from './constants';

const App: React.FC = () => {
  const [session, setSession] = useState<ParkingSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualText, setManualText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load session on mount
  useEffect(() => {
    const saved = getSession();
    if (saved) {
      setSession(saved);
      // If it was stuck analyzing (e.g. page reload), retry analysis
      if (saved.isAnalyzing) {
        performAnalysis(saved);
      }
    }
  }, []);

  const performAnalysis = async (currentSession: ParkingSession) => {
    try {
      const analysis = await analyzeParkingLocation({
        image: currentSession.image,
        text: currentSession.manualLocation
      });
      
      const updatedSession: ParkingSession = {
        ...currentSession,
        analysis,
        isAnalyzing: false
      };
      setSession(updatedSession);
      saveSession(updatedSession);
    } catch (error) {
      console.error("Analysis failed", error);
      const failedSession = { ...currentSession, isAnalyzing: false };
      setSession(failedSession);
      saveSession(failedSession);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIsLoading(true);
      try {
        const file = e.target.files[0];
        const base64 = await compressImage(file);
        
        const newSession: ParkingSession = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          image: base64,
          isAnalyzing: true,
        };

        setSession(newSession);
        saveSession(newSession);
        performAnalysis(newSession);

      } catch (error) {
        console.error("Error processing image", error);
        alert("Failed to process image.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleManualSubmit = (text: string) => {
    if (!text.trim()) return;

    setIsLoading(true);
    
    const newSession: ParkingSession = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      manualLocation: text,
      isAnalyzing: true,
    };

    setSession(newSession);
    saveSession(newSession);
    setShowManualInput(false);
    setManualText("");
    
    setTimeout(() => performAnalysis(newSession), 500);
    setIsLoading(false);
  };

  const onManualFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleManualSubmit(manualText);
  };

  const handleEndSession = () => {
    setTimeout(() => {
      clearSession();
      setSession(null);
      setShowManualInput(false);
      setManualText("");
    }, 150);
  };

  const triggerCamera = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-lux-black text-lux-silver flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden border-x border-white/5 font-sans selection:bg-lux-accent selection:text-black">
      
      {/* Ambient Background Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-lux-accent/5 rounded-full blur-[128px] pointer-events-none z-0" />

      {/* Header */}
      <header className="bg-lux-black/80 backdrop-blur-xl px-6 py-5 border-b border-white/5 sticky top-0 z-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white text-black p-1.5 rounded">
            <Car className="w-4 h-4" />
          </div>
          <span className="text-base font-light text-white tracking-[0.1em] uppercase">MallCompass</span>
        </div>
        {session && (
           <button 
             onClick={() => setSession(null)} 
             className="text-[9px] font-bold text-lux-muted hover:text-white uppercase tracking-widest border border-white/10 px-2 py-1 rounded hover:border-white/30 transition-colors"
           >
             Dev Reset
           </button>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto relative scroll-smooth z-10">
        
        {!session ? (
          <div className="h-full flex flex-col animate-in fade-in zoom-in duration-700">
            
            {!showManualInput ? (
              <div className="flex-1 flex flex-col justify-center">
                <div className="space-y-6 mb-12 text-center">
                  {/* Hero Icon */}
                  <div className="relative w-24 h-24 mx-auto mb-8 group">
                    <div className="absolute inset-0 bg-lux-accent/20 blur-xl rounded-full group-hover:bg-lux-accent/30 transition-all duration-700"></div>
                    <div className="relative w-full h-full bg-[#111] rounded-full flex items-center justify-center border border-white/10 shadow-2xl">
                       <Map className="w-10 h-10 text-lux-silver font-light stroke-1" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h2 className="text-3xl font-extralight text-white tracking-tight">Identify Location</h2>
                    <p className="text-lux-muted text-sm max-w-[260px] mx-auto leading-relaxed font-light">
                      Capture your parking pillar or enter details manually for intelligent navigation.
                    </p>
                  </div>
                </div>

                <div className="space-y-4 w-full">
                  <Button 
                    onClick={triggerCamera} 
                    size="lg" 
                    variant="primary"
                    fullWidth 
                    className="h-16 text-sm tracking-widest font-semibold"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <><Loader2 className="mr-3 h-5 w-5 animate-spin text-gray-500" /> PROCESSING</>
                    ) : (
                      <><Camera className="mr-3 h-5 w-5" /> SCAN LOCATION</>
                    )}
                  </Button>
                  
                  <Button 
                    onClick={() => setShowManualInput(true)} 
                    variant="outline"
                    size="lg" 
                    fullWidth 
                    className="h-16 text-sm tracking-widest font-semibold"
                    disabled={isLoading}
                  >
                    <Keyboard className="mr-3 h-5 w-5 text-lux-silver" /> MANUAL ENTRY
                  </Button>
                </div>

                <div className="mt-16 text-center">
                  <p className="text-[10px] text-white/20 uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2">
                    <Sparkles className="w-2 h-2 text-lux-accent" /> AI Intelligence Active
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col animate-in slide-in-from-right duration-500">
                <div className="flex justify-between items-center mb-10">
                  <button 
                    onClick={() => setShowManualInput(false)} 
                    className="flex items-center text-lux-muted hover:text-white text-xs uppercase tracking-widest transition-colors group"
                  >
                    <ArrowRight className="w-3 h-3 mr-2 rotate-180 group-hover:-translate-x-1 transition-transform" /> Return
                  </button>
                  <h3 className="text-xs font-bold text-white uppercase tracking-[0.2em]">Manual Input</h3>
                </div>
                
                <form onSubmit={onManualFormSubmit} className="space-y-8">
                  <div className="space-y-4 text-left">
                    <label htmlFor="location" className="text-xs font-semibold text-lux-muted uppercase tracking-wider block pl-1">
                      Zone Code / Pillar
                    </label>
                    <div className="relative group">
                      <input
                        id="location"
                        type="text"
                        value={manualText}
                        onChange={(e) => setManualText(e.target.value)}
                        placeholder="E.g. G12"
                        className="w-full pl-6 pr-6 py-5 rounded-lg border border-white/10 bg-white/5 text-2xl font-light text-white placeholder:text-white/10 focus:ring-1 focus:ring-lux-accent focus:border-transparent focus:bg-white/10 outline-none transition-all"
                        autoFocus
                      />
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 opacity-0 group-focus-within:opacity-100 transition-opacity duration-500">
                         <Keyboard className="w-5 h-5 text-lux-accent" />
                      </div>
                    </div>
                  </div>
                  
                  <Button type="submit" variant="secondary" size="lg" fullWidth disabled={!manualText.trim()} className="h-16 font-bold text-sm">
                    CONFIRM LOCATION
                  </Button>
                </form>

                {/* Quick Test Section */}
                <div className="mt-12 border-t border-white/5 pt-8">
                   <p className="text-[10px] font-bold text-lux-muted uppercase tracking-widest mb-5 pl-1">Examples</p>
                   <div className="space-y-3">
                     {EXAMPLE_LOCATIONS.map((loc) => (
                       <button
                         key={loc.code}
                         onClick={() => handleManualSubmit(loc.code)}
                         className="w-full text-left p-4 rounded bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-white/10 transition-all flex justify-between items-center group"
                       >
                         <div>
                           <span className="font-medium text-white block tracking-wide text-sm">{loc.code}</span>
                           <span className="text-[10px] text-lux-muted uppercase tracking-wider mt-1 block">{loc.label}</span>
                         </div>
                         <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-lux-accent group-hover:translate-x-1 transition-all duration-300" />
                       </button>
                     ))}
                   </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in duration-700">
             <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h2 className="text-sm font-bold text-white uppercase tracking-widest">Session Active</h2>
                <button 
                  className="text-lux-accent hover:text-white text-[10px] font-bold uppercase tracking-widest bg-lux-accent/10 hover:bg-lux-accent/20 px-4 py-2 rounded transition-all flex items-center gap-2"
                  onClick={() => performAnalysis(session)}
                  disabled={session.isAnalyzing}
                >
                  {session.isAnalyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <History className="w-3 h-3" />}
                  {session.isAnalyzing ? 'Updating...' : 'Update AI'}
                </button>
             </div>
             
             <ParkingCard session={session} onDelete={handleEndSession} />
          </div>
        )}

        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileSelect}
        />
      </main>
    </div>
  );
};

export default App;