import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Activity, MessageSquare, AlertCircle, Volume2 } from 'lucide-react';
import { useLiveAPI, Transcription } from '../hooks/useLiveAPI';

export default function Dashboard() {
  const { isConnected, isConnecting, transcriptions, error, volume, connect, disconnect } = useLiveAPI();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcriptions]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e0e0e0] font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.4)]">
              <Activity className="w-5 h-5 text-black" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">EchoTranscribe</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">Real-time ID/EN Transcriber</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isConnected && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-500 uppercase tracking-wider">Live Session Active</span>
              </div>
            )}
            
            <button
              onClick={isConnected ? disconnect : connect}
              disabled={isConnecting}
              className={`
                flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all duration-300
                ${isConnected 
                  ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white' 
                  : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]'
                }
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              {isConnecting ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Connecting...
                </>
              ) : isConnected ? (
                <>
                  <MicOff className="w-4 h-4" />
                  End Session
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Start Conversation
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Status & Visualization */}
        <div className="lg:col-span-1 space-y-6">
          <section className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h2 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-6 flex items-center gap-2">
              <Activity className="w-3 h-3" />
              Audio Engine
            </h2>
            
            <div className="aspect-square rounded-xl border border-dashed border-white/10 flex items-center justify-center relative overflow-hidden group">
              {isConnected ? (
                <div className="flex items-end gap-1 h-24">
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ 
                        height: [
                          20, 
                          Math.max(20, volume * 500 * (0.5 + Math.random())), 
                          20
                        ] 
                      }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 0.2,
                        ease: "easeInOut"
                      }}
                      className="w-1.5 bg-emerald-500/60 rounded-full"
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center space-y-3 opacity-40">
                  <Mic className="w-8 h-8 mx-auto" />
                  <p className="text-xs font-mono">Microphone Idle</p>
                </div>
              )}
              
              {/* Decorative radial lines */}
              <div className="absolute inset-0 border-[20px] border-white/5 rounded-full scale-110 pointer-events-none" />
              <div className="absolute inset-0 border-[1px] border-dashed border-white/5 rounded-full scale-75 pointer-events-none" />
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-white/40 uppercase">Mode</span>
                <span className="text-emerald-500">Transcription Only</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-white/40 uppercase">Languages</span>
                <span>ID / EN Support</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-white/40 uppercase">Diarization</span>
                <span className="text-emerald-500">Active (Multi-Speaker)</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-white/40 uppercase">Model</span>
                <span>Gemini 2.5 Flash Native</span>
              </div>
            </div>
          </section>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex gap-3 items-start"
            >
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Connection Error</p>
                <p className="text-xs text-red-400/80 leading-relaxed">{error}</p>
              </div>
            </motion.div>
          )}

            <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4">
              <p className="text-[10px] leading-relaxed text-emerald-500/60 font-mono italic">
                "EchoTranscribe is now in Transcription-Only mode. It will only transcribe Indonesian and English conversations and will not provide AI responses."
              </p>
            </div>
        </div>

        {/* Right Column: Transcriptions/Subtitles */}
        <div className="lg:col-span-2 flex flex-col h-[calc(100vh-12rem)]">
          <section className="flex-1 bg-white/5 border border-white/10 rounded-2xl flex flex-col overflow-hidden backdrop-blur-sm">
            <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <h2 className="text-xs font-mono uppercase tracking-widest text-white/40 flex items-center gap-2">
                <MessageSquare className="w-3 h-3" />
                Live Transcription
              </h2>
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-white/10" />
                <div className="w-2 h-2 rounded-full bg-white/10" />
                <div className="w-2 h-2 rounded-full bg-white/10" />
              </div>
            </div>

            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth custom-scrollbar"
            >
              <AnimatePresence initial={false}>
                {transcriptions.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 space-y-4">
                    <MessageSquare className="w-12 h-12" />
                    <p className="text-sm font-mono tracking-widest uppercase">Waiting for input...</p>
                  </div>
                ) : (
                  transcriptions.map((t) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, x: t.sender === 'user' ? -10 : 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex flex-col ${t.sender === 'user' ? 'items-start' : 'items-end'}`}
                    >
                      <div className={`
                        max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed
                        ${t.sender === 'user' 
                          ? 'bg-white/5 border border-white/10 text-white/90 rounded-tl-none' 
                          : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-100 rounded-tr-none'
                        }
                      `}>
                        <div className="flex items-center gap-2 mb-1 opacity-40">
                          {t.sender === 'user' ? <Mic className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                          <span className="text-[9px] font-mono uppercase tracking-tighter">
                            {t.sender === 'user' ? 'You' : 'Echo AI'} • {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                        {t.text}
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-white/10'}`} />
                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider">Mic Input</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-blue-500 animate-pulse' : 'bg-white/10'}`} />
                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider">AI Thinking</span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-white/20 uppercase">v1.0.4-stable</span>
            </div>
          </section>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}} />
    </div>
  );
}
