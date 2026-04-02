/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, X, Loader2, Flame, Zap, Droplets, Wheat, Info, ChevronRight, Scan, RefreshCcw, Check, Cpu, BarChart3, Candy, Menu, History, ArrowLeft, Trash2 } from 'lucide-react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { cn } from './lib/utils';
import { analyzeFoodImage, NutritionData } from './services/geminiService';
import HowItWorks from './pages/HowItWorks';

type AppState = 'idle' | 'camera' | 'preview' | 'analyzing' | 'result';

interface HistoryItem {
  id: string;
  name: string;
  image: string;
  calories: number;
  protein: string;
  carbs: string;
  fats: string;
  sugar: string;
  ingredients: string[];
  estimatedPortion: string;
  confidenceLevel: string;
  timestamp: number;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
    </Routes>
  );
}

function Home() {
  const navigate = useNavigate();
  const [state, setState] = useState<AppState>('idle');
  const [image, setImage] = useState<string | null>(null);
  const [results, setResults] = useState<NutritionData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedFeature, setExpandedFeature] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  // History State
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<HistoryItem | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    setError(null);
    console.log("DEBUG: Starting camera initialization. Protocol:", window.location.protocol);
    if (window.location.protocol === 'file:') {
      const msg = "Camera API (getUserMedia) does not work on file:// protocol. Please use a local server (localhost) or HTTPS.";
      console.error(msg);
      setError(msg);
      alert(msg);
      return;
    }

    try {
      stopCamera();

      console.log("DEBUG: Requesting camera access (facingMode: environment)...");
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      
      console.log("DEBUG: SUCCESS - Camera stream obtained:", stream);
      console.log("DEBUG: Stream Tracks:", stream.getTracks().map(t => ({ label: t.label, kind: t.kind, enabled: t.enabled, readyState: t.readyState })));
      
      streamRef.current = stream;
      setImage(null);
      setResults(null);
      setState('camera');
    } catch (err) {
      console.error('DEBUG: CRITICAL - Camera access error:', err);
      let errorMessage = 'Camera access denied or not available.';
      if (err instanceof Error) {
        errorMessage += ` Details: ${err.name} - ${err.message}`;
      }
      setError(errorMessage);
      alert(errorMessage);
      setState('idle');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      console.log("Stopping camera stream tracks...");
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log("Track stopped:", track.label);
      });
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (video) {
      console.log("DEBUG: Attempting capture. Video State:", {
        readyState: video.readyState,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
        paused: video.paused
      });

      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        console.log("DEBUG: Video ready for capture. Drawing to canvas...");
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
          console.log("DEBUG: Photo captured successfully.");
          setImage(dataUrl);
          stopCamera();
          setState('preview');
        }
      } else {
        console.error("DEBUG: Video element not ready for capture. readyState:", video.readyState, "Dimensions:", video.videoWidth, "x", video.videoHeight);
        alert("Camera is still warming up. Please wait a second and try again.");
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setImage(dataUrl);
        setResults(null);
        setState('preview');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setState('analyzing');
    setError(null);
    try {
      const data = await analyzeFoodImage(image);
      setResults(data);
      
      // Save to History
      const newHistoryItem: HistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        name: data.foodName,
        image: image,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs,
        fats: data.fats,
        sugar: data.sugar,
        ingredients: data.ingredients,
        estimatedPortion: data.estimatedPortion,
        confidenceLevel: data.confidenceLevel,
        timestamp: Date.now()
      };
      
      setHistoryList(prev => [newHistoryItem, ...prev]);
      setState('result');
    } catch (err) {
      console.error('Analysis error:', err);
      setError('Failed to analyze image. Please try again.');
      setState('preview');
    }
  };

  const reset = () => {
    stopCamera();
    setImage(null);
    setResults(null);
    setError(null);
    setState('idle');
  };

  const deleteHistoryItem = (id: string) => {
    setHistoryList(prev => prev.filter(item => item.id !== id));
    if (selectedHistoryItem?.id === id) {
      setSelectedHistoryItem(null);
    }
  };

  // Handle Mouse Move for Parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Handle Scroll for Navbar
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      if (scrollY > 50) {
        setIsScrolled(prev => {
          if (!prev) return true;
          return prev;
        });
      } else {
        setIsScrolled(prev => {
          if (prev) return false;
          return prev;
        });
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Load History from LocalStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('nutriscan_history');
    if (savedHistory) {
      try {
        setHistoryList(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save History to LocalStorage
  useEffect(() => {
    localStorage.setItem('nutriscan_history', JSON.stringify(historyList));
  }, [historyList]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  // Handle Modal Scroll Lock & ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsHistoryOpen(false);
    };

    if (isHistoryOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEsc);
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isHistoryOpen]);

  // Effect to handle video element attachment when state changes to 'camera'
  useEffect(() => {
    let isMounted = true;
    let animationFrameId: number;

    const attachStream = () => {
      if (!isMounted) return;

      const video = videoRef.current;
      const stream = streamRef.current;

      if (state === 'camera' && video && stream) {
        console.log("DEBUG: Attaching stream to video element...");
        
        // Ensure video is muted for autoplay
        video.muted = true;
        video.srcObject = stream;

        video.onloadedmetadata = () => {
          if (!isMounted) return;
          console.log("DEBUG: Video metadata loaded. Dimensions:", video.videoWidth, "x", video.videoHeight, "readyState:", video.readyState);
          
          video.play().then(() => {
            console.log("DEBUG: SUCCESS - Video playback started.");
          }).catch(error => {
            console.error("DEBUG: ERROR - Video playback failed:", error);
            alert("Could not start video playback. Please ensure camera permissions are granted.");
          });
        };

        video.onerror = (e) => {
          console.error("DEBUG: VIDEO ELEMENT ERROR:", e);
        };
      } else if (state === 'camera') {
        // If state is camera but ref is not ready, try again in next frame
        animationFrameId = requestAnimationFrame(attachStream);
      }
    };

    if (state === 'camera') {
      animationFrameId = requestAnimationFrame(attachStream);
    }

    return () => {
      isMounted = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [state]);

  return (
    <>
      {/* Smart Floating Header */}
      <header 
        className="fixed top-0 left-0 w-full z-[99999] flex justify-center transition-all duration-300 ease-in-out select-none bg-black/40 backdrop-blur-xl shadow-2xl py-4"
        style={{ transform: 'translateZ(0)', willChange: 'transform' }}
      >
        <div className="w-full max-w-7xl mx-auto px-6 flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 cursor-pointer group" 
            onClick={reset}
          >
            <div className="bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:scale-110 transition-all duration-500 group-hover:rotate-6 w-10 h-10">
              <Scan className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60 transition-all duration-300 text-xl">
              NutriScan AI
            </span>
          </motion.div>

          {/* Desktop Menu */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden md:flex items-center p-1 rounded-xl bg-white/5 backdrop-blur-md shadow-2xl transition-all duration-300 scale-95"
          >
            <motion.a 
              href="#home" 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-5 py-2 rounded-lg text-xs font-bold text-white/60 hover:text-white hover:bg-white/5 transition-all duration-300 relative group overflow-hidden"
            >
              <span className="relative z-10">Home</span>
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/10 to-orange-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            </motion.a>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <motion.a 
              href="#features" 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-5 py-2 rounded-lg text-xs font-bold text-white/60 hover:text-white hover:bg-white/5 transition-all duration-300 relative group overflow-hidden"
            >
              <span className="relative z-10">Features</span>
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/10 to-orange-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            </motion.a>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <motion.button 
              onClick={() => navigate('/how-it-works')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-5 py-2 rounded-lg text-xs font-bold text-white/60 hover:text-white hover:bg-white/5 transition-all duration-300 relative group overflow-hidden cursor-pointer flex items-center gap-2"
            >
              <Info className="w-3 h-3" />
              <span className="relative z-10">How it works</span>
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/10 to-orange-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            </motion.button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <motion.button 
              onClick={() => setIsHistoryOpen(true)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-5 py-2 rounded-lg text-xs font-bold text-white/60 hover:text-white hover:bg-white/5 transition-all duration-300 relative group overflow-hidden cursor-pointer flex items-center gap-2"
            >
              <History className="w-3 h-3" />
              <span className="relative z-10">History</span>
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/10 to-orange-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            </motion.button>
          </motion.div>

          {/* Mobile Menu Toggle */}
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden ml-auto p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md text-white"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </motion.button>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-full left-6 right-6 mt-4 p-6 rounded-3xl bg-black/80 backdrop-blur-2xl border border-white/10 shadow-2xl md:hidden flex flex-col gap-4 z-[99999]"
            >
              <a 
                href="#home" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors group"
              >
                <span className="font-bold">Home</span>
                <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-white transition-colors" />
              </a>
              <a 
                href="#features" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors group"
              >
                <span className="font-bold">Features</span>
                <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-white transition-colors" />
              </a>
              <button 
                onClick={() => {
                  navigate('/how-it-works');
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors group text-left"
              >
                <div className="flex items-center gap-3">
                  <Info className="w-5 h-5 text-orange-500" />
                  <span className="font-bold">How it works</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-white transition-colors" />
              </button>
              <button 
                onClick={() => {
                  setIsHistoryOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors group text-left"
              >
                <div className="flex items-center gap-3">
                  <History className="w-5 h-5 text-orange-500" />
                  <span className="font-bold">Scan History</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-white transition-colors" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <div className="min-h-screen scroll-smooth relative">
        <div className="overflow-x-hidden">
        {/* Professional Animated Background */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-black">
          {/* Layer 1: Base Image with Parallax */}
          <motion.div 
            style={{ 
              x: mousePos.x * -0.5, 
              y: mousePos.y * -0.5,
              scale: 1.1
            }}
            className="absolute inset-0 bg-scanner-main" 
          />
          
          {/* Layer 2: Animated Gradient Flow */}
          <div className="gradient-flow" />
          
          {/* Layer 3: Scanning System Effect */}
          <div className="grid-overlay" />
          <div className="scan-line" />
          <div className="vignette" />
          
          {/* AI Scan Ripples */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="scan-ripple w-[400px] h-[400px]" style={{ animationDelay: '0s' }} />
            <div className="scan-ripple w-[600px] h-[600px]" style={{ animationDelay: '1s' }} />
            <div className="scan-ripple w-[800px] h-[800px]" style={{ animationDelay: '2s' }} />
          </div>
          
          {/* Layer 4: Particles / Floating Elements */}
          <div className="absolute inset-0">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  x: Math.random() * 100 + "%", 
                  y: Math.random() * 100 + "%",
                  opacity: Math.random() * 0.5
                }}
                animate={{ 
                  y: [null, "-=100px", "+=100px"],
                  x: [null, "+=50px", "-=50px"],
                }}
                transition={{ 
                  duration: 10 + Math.random() * 20, 
                  repeat: Infinity, 
                  ease: "linear" 
                }}
                className="particle"
                style={{ 
                  width: Math.random() * 3 + "px", 
                  height: Math.random() * 3 + "px",
                  filter: "blur(1px)"
                }}
              />
            ))}
          </div>

          {/* Dark Radial/Linear Overlay */}
          <div className="absolute inset-0 bg-scanner-overlay" />
          
          {/* Subtle Glowing Gradient Blobs with Parallax */}
          <motion.div 
            animate={{ x: mousePos.x * 1.5, y: mousePos.y * 1.5 }}
            className="glow-blob w-[800px] h-[800px] bg-orange-500/10 top-[-300px] left-[-300px]" 
            style={{ animationDelay: '0s' }}
          />
          <motion.div 
            animate={{ x: mousePos.x * -1.5, y: mousePos.y * -1.5 }}
            className="glow-blob w-[1000px] h-[1000px] bg-blue-500/10 bottom-[-400px] right-[-400px]" 
            style={{ animationDelay: '-6s' }}
          />
        </div>

        <main className="relative z-10 max-w-7xl mx-auto px-6">

        <div id="home" className="min-h-screen flex items-center justify-center pb-24">
          <div className="w-full grid lg:grid-cols-2 gap-12 items-center py-12 md:py-24">
            {/* Left Content */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-start"
          >
            {/* Badge - Centered on mobile, left-aligned on desktop */}
            <div className="w-full flex justify-center md:justify-start mt-20 md:mt-0 mb-6 md:mb-8">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-orange-500/5 border border-orange-500/20 backdrop-blur-md shadow-[0_0_30px_rgba(249,115,22,0.05)]"
              >
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-400/80">System Active</span>
                </div>
                <div className="w-px h-3 bg-white/10" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">Real-time Vision AI</span>
              </motion.div>
            </div>

            <h1 className="text-5xl md:text-8xl font-black tracking-tighter leading-[0.85] mb-6">
              AI Food <br />
              <span className="text-orange-500 inline-flex overflow-hidden">
                {"Scanner".split("").map((letter, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: i * 0.08,
                      ease: "easeOut",
                      repeat: Infinity,
                      repeatDelay: 2,
                      repeatType: "loop"
                    }}
                    className="inline-block"
                    style={{ textShadow: '0 0 20px rgba(249,115,22,0.3)' }}
                  >
                    {letter}
                  </motion.span>
                ))}
              </span>
            </h1>
            <p className="text-lg md:text-xl text-white/50 max-w-md mb-10 leading-relaxed">
              Experience the future of nutrition. Point your camera at any meal and get instant, accurate nutritional data.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => {
                  startCamera();
                  document.getElementById("scanner-section")?.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                  });
                }}
                className="group relative flex items-center justify-center gap-3 px-10 py-5 bg-white text-black rounded-2xl font-bold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-white/10"
              >
                <Camera className="w-5 h-5" />
                <span>Scan with Camera</span>
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-3 px-10 py-5 bg-white/5 border border-white/10 rounded-2xl font-bold hover:bg-white/10 transition-all backdrop-blur-md"
              >
                <Upload className="w-5 h-5" />
                Upload Image
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
          </motion.div>

          {/* Right Content - Visuals */}
          <div id="scanner-section" className="relative aspect-square md:aspect-auto md:h-[600px]">
            <AnimatePresence mode="wait">
              {state === 'idle' && (
                <motion.div 
                  key="hero-image"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="relative w-full h-full rounded-[48px] overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl"
                >
                  <img 
                    src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2070&auto=format&fit=crop" 
                    alt="Scanning Food" 
                    className="w-full h-full object-cover opacity-20 blur-sm"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Floating UI Elements */}
                  <div className="absolute top-10 left-10 p-5 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/40">
                        <Flame className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black">Calories</div>
                        <div className="text-xl font-black text-white">450 kcal</div>
                      </div>
                    </div>
                  </div>

                  <div className="absolute bottom-10 right-10 p-5 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/40">
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black">Protein</div>
                        <div className="text-xl font-black text-white">24g</div>
                      </div>
                    </div>
                  </div>

                  {/* Scanning Area */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative w-72 h-72">
                      <div className="absolute inset-0 border-2 border-orange-500/30 rounded-[40px]" />
                      <div className="absolute inset-0 overflow-hidden rounded-[40px]">
                        <motion.div 
                          animate={{ top: ['-10%', '110%', '-10%'] }}
                          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                          className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent shadow-[0_0_20px_rgba(249,115,22,0.8)] z-10"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-orange-500/0 via-orange-500/5 to-orange-500/0" />
                      </div>
                      
                      {/* Corner Accents */}
                      <div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-orange-500 rounded-tl-xl" />
                      <div className="absolute -top-1 -right-1 w-6 h-6 border-t-2 border-r-2 border-orange-500 rounded-tr-xl" />
                      <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-2 border-l-2 border-orange-500 rounded-bl-xl" />
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-orange-500 rounded-br-xl" />
                    </div>
                  </div>
                </motion.div>
              )}

              {state === 'camera' && (
                <motion.div 
                  key="camera"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative w-full h-full rounded-[40px] overflow-hidden bg-black border border-white/10"
                >
                  {/* REAL LIVE VIDEO FEED */}
                  <video 
                    id="video"
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted
                    className="absolute inset-0 w-full h-full object-cover z-10"
                    style={{ display: 'block', opacity: 1 }}
                  />
                  
                  {/* Camera Overlay Frame */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <div className="w-72 h-72 border-2 border-white/40 rounded-3xl relative">
                      <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-orange-500 rounded-tl-xl" />
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-orange-500 rounded-tr-xl" />
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-orange-500 rounded-bl-xl" />
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-orange-500 rounded-br-xl" />
                      
                      <motion.div 
                        animate={{ top: ['10%', '90%', '10%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute left-4 right-4 h-0.5 bg-orange-500/50 blur-[2px]"
                      />
                    </div>
                  </div>

                  <div className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-6 z-30">
                    <p className="text-sm font-medium text-white/60 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full">
                      Point at your food
                    </p>
                    <div className="flex items-center gap-8">
                      <button 
                        onClick={reset}
                        className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                      >
                        <X className="w-6 h-6" />
                      </button>
                      
                      {/* REAL CAPTURE BUTTON */}
                      <button 
                        onClick={capturePhoto}
                        className="group w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-2xl active:scale-90 transition-all"
                        title="Capture Photo"
                      >
                        <div className="w-16 h-16 rounded-full border-4 border-black/10 flex items-center justify-center">
                          <div className="w-14 h-14 rounded-full bg-orange-500 group-hover:bg-orange-600 transition-colors" />
                        </div>
                      </button>
                      
                      <div className="w-12 h-12" /> {/* Spacer */}
                    </div>
                  </div>
                </motion.div>
              )}

              {(state === 'preview' || state === 'analyzing') && image && (
                <motion.div 
                  key="preview"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="relative w-full h-full rounded-[40px] overflow-hidden border border-white/10"
                >
                  {/* CAPTURED IMAGE PREVIEW */}
                  <img src={image} alt="Captured Food" className="w-full h-full object-cover" />
                  
                  {state === 'analyzing' && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center">
                      <div className="relative w-48 h-48 mb-8">
                        <motion.div 
                          animate={{ top: ['0%', '100%', '0%'] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="absolute left-0 right-0 h-1 bg-orange-500 shadow-[0_0_20px_rgba(249,115,22,1)] z-10"
                        />
                        <div className="absolute inset-0 border-2 border-orange-500/30 rounded-2xl overflow-hidden">
                          <img src={image} className="w-full h-full object-cover opacity-50" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-orange-400 font-bold tracking-widest uppercase text-sm">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing with AI...
                      </div>
                    </div>
                  )}

                  {state === 'preview' && (
                    <div className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-6 px-8">
                      <div className="flex w-full gap-4">
                        <button 
                          onClick={startCamera}
                          className="flex-1 flex items-center justify-center gap-2 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl font-bold hover:bg-white/20 transition-all"
                        >
                          <RefreshCcw className="w-5 h-5" />
                          Retake
                        </button>
                        <button 
                          onClick={handleAnalyze}
                          className="flex-1 flex items-center justify-center gap-2 py-4 bg-orange-500 rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20"
                        >
                          <Check className="w-5 h-5" />
                          Analyze
                        </button>
                      </div>
                      <button onClick={reset} className="text-white/40 text-sm font-medium hover:text-white transition-colors">
                        Cancel
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {state === 'result' && results && (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative w-full h-full rounded-[40px] overflow-hidden border border-white/10 bg-black/80 backdrop-blur-xl p-8 overflow-y-auto custom-scrollbar"
                >
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h2 className="text-3xl font-bold tracking-tight mb-2">{results.foodName}</h2>
                      <div className="flex gap-2">
                        <span className={cn(
                          "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                          results.confidenceLevel === 'High' ? "bg-green-500/20 text-green-400" :
                          results.confidenceLevel === 'Medium' ? "bg-yellow-500/20 text-yellow-400" :
                          "bg-red-500/20 text-red-400"
                        )}>
                          {results.confidenceLevel} Confidence
                        </span>
                        <span className="px-2 py-1 rounded bg-white/5 text-white/40 text-[10px] font-bold uppercase tracking-wider">
                          Est. {results.estimatedPortion}
                        </span>
                      </div>
                    </div>
                    <button onClick={reset} className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <NutrientCard icon={<Flame className="text-orange-500" />} label="Calories" value={`${results.calories} kcal`} />
                    <NutrientCard icon={<Zap className="text-blue-500" />} label="Protein" value={results.protein} />
                    <NutrientCard icon={<Droplets className="text-yellow-500" />} label="Fats" value={results.fats} />
                    <NutrientCard icon={<Wheat className="text-green-500" />} label="Carbs" value={results.carbs} />
                    <NutrientCard icon={<Candy className="text-pink-500" />} label="Sugar" value={results.sugar} />
                  </div>

                  <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-2 mb-4 text-sm font-bold text-white/60 uppercase tracking-widest">
                      <Info className="w-4 h-4" />
                      Key Ingredients
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {results.ingredients.map((ing, i) => (
                        <span key={i} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm">
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={reset}
                    className="w-full mt-8 py-4 rounded-2xl bg-white text-black font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Scan Another Item
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              {error && state === 'idle' && (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center rounded-[40px]"
                >
                  <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mb-4">
                    <X className="w-8 h-8 text-red-500" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Camera Error</h3>
                  <p className="text-white/60 mb-6">{error}</p>
                  <button onClick={reset} className="px-8 py-3 rounded-xl bg-white text-black font-bold">Try Again</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        </div>

        {/* Features Section */}
        <section id="features" className="py-24 relative select-none cursor-default outline-none caret-transparent">
          <div className="text-center mb-20 relative">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-b from-orange-400 via-white to-white bg-clip-text text-transparent"
            >
              Powerful AI Capabilities
            </motion.h2>
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              whileInView={{ width: 100, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="h-1 w-24 bg-orange-500 mx-auto rounded-full blur-[1px] shadow-[0_0_15px_rgba(249,115,22,0.5)]"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative z-10">
            <FeatureCard 
              index={0}
              isExpanded={expandedFeature === 0}
              onToggle={() => setExpandedFeature(expandedFeature === 0 ? null : 0)}
              title="Instant Recognition" 
              desc="Our AI identifies thousands of food items instantly with high precision."
              details={[
                "Detects 1000+ food items",
                "Real-time AI vision processing",
                "High precision identification"
              ]}
              icon={<Scan className="w-6 h-6 text-orange-500" />}
              isAnyExpanded={expandedFeature !== null}
            />
            <FeatureCard 
              index={1}
              isExpanded={expandedFeature === 1}
              onToggle={() => setExpandedFeature(expandedFeature === 1 ? null : 1)}
              title="Detailed Macros" 
              desc="Get a complete breakdown of proteins, fats, carbs, and total calories."
              details={[
                "Accurate calorie estimation",
                "Protein, fats, carbs breakdown",
                "Smart nutrition insights"
              ]}
              icon={<Zap className="w-6 h-6 text-blue-500" />}
              isAnyExpanded={expandedFeature !== null}
            />
            <FeatureCard 
              index={2}
              isExpanded={expandedFeature === 2}
              onToggle={() => setExpandedFeature(expandedFeature === 2 ? null : 2)}
              title="Ingredient Analysis" 
              desc="Understand what's inside your meal with our ingredient detection system."
              details={[
                "Detect hidden ingredients",
                "Analyze food composition",
                "Supports diet awareness"
              ]}
              icon={<Info className="w-6 h-6 text-green-500" />}
              isAnyExpanded={expandedFeature !== null}
            />
          </div>

          {/* Backdrop for expansion */}
          <AnimatePresence>
            {expandedFeature !== null && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setExpandedFeature(null)}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-0"
              />
            )}
          </AnimatePresence>
        </section>
      </main>

        {/* Footer */}
        <footer className="border-t border-white/10 py-12 mt-24">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <Scan className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold tracking-tight">NutriScan AI</span>
            </div>
            <p className="text-white/40 text-sm">© 2026 NutriScan AI.</p>
            <div className="flex gap-6 text-sm text-white/60">
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
            </div>
          </div>
        </footer>
      </div>
    </div>

    <HistoryModal 
        isOpen={isHistoryOpen} 
        onClose={() => {
          setIsHistoryOpen(false);
          setSelectedHistoryItem(null);
        }} 
        history={historyList}
        selectedItem={selectedHistoryItem}
        onSelectItem={setSelectedHistoryItem}
        onDeleteItem={deleteHistoryItem}
      />
    </>
  );
}

function NutrientCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="p-4 rounded-3xl bg-white/5 border border-white/10 flex flex-col gap-1">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">{label}</span>
      </div>
      <div className="text-xl font-bold">{value}</div>
    </div>
  );
}

function FeatureCard({ 
  title, 
  desc, 
  icon, 
  details, 
  isExpanded, 
  onToggle, 
  isAnyExpanded 
}: { 
  title: string, 
  desc: string, 
  icon: React.ReactNode, 
  details: string[], 
  isExpanded: boolean, 
  onToggle: () => void,
  isAnyExpanded: boolean,
  index: number
}) {
  return (
    <motion.div 
      layout
      onClick={onToggle}
      initial={false}
      animate={{ 
        scale: isExpanded ? 1.05 : 1,
        opacity: isAnyExpanded && !isExpanded ? 0.5 : 1,
        zIndex: isExpanded ? 20 : 1
      }}
      className={cn(
        "p-8 rounded-[40px] bg-white/5 border border-white/10 backdrop-blur-xl transition-all duration-500 cursor-pointer group relative overflow-hidden",
        isExpanded ? "shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_20px_rgba(255,255,255,0.05)] border-white/20" : "hover:bg-white/10 hover:border-white/20 hover:shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
      )}
    >
      {/* Hover Glow Ripple */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      <div className="relative z-10">
        <motion.div 
          layout="position"
          className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
        >
          {icon}
        </motion.div>
        
        <motion.h3 layout="position" className="text-2xl font-bold mb-4 tracking-tight">{title}</motion.h3>
        
        <motion.p layout="position" className="text-white/50 leading-relaxed text-base mb-6">
          {desc}
        </motion.p>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="pt-6 border-t border-white/10 mt-6"
            >
              <ul className="space-y-4">
                {details.map((detail, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 + 0.2 }}
                    className="flex items-center gap-3 text-white/70 text-sm"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
                    {detail}
                  </motion.li>
                ))}
              </ul>
              
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-8 text-[10px] font-bold uppercase tracking-[0.2em] text-white/30"
              >
                Click to collapse
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function HistoryModal({ 
  isOpen, 
  onClose, 
  history, 
  selectedItem, 
  onSelectItem,
  onDeleteItem
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  history: HistoryItem[],
  selectedItem: HistoryItem | null,
  onSelectItem: (item: HistoryItem | null) => void,
  onDeleteItem: (id: string) => void
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 md:p-8"
        >
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-2xl bg-zinc-900/90 border border-white/10 rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-3">
                {selectedItem && (
                  <button 
                    onClick={() => onSelectItem(null)}
                    className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                <h2 className="text-xl font-bold tracking-tight">
                  {selectedItem ? 'Scan Details' : 'Scan History'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {selectedItem && (
                  <button 
                    onClick={() => onDeleteItem(selectedItem.id)}
                    className="p-2 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors mr-2"
                    title="Delete this scan"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <button 
                  onClick={onClose}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {!selectedItem ? (
                <div className="space-y-4">
                  {history.length === 0 ? (
                    <div className="py-20 text-center">
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <History className="w-8 h-8 text-white/20" />
                      </div>
                      <p className="text-white/40">No scans yet. Start scanning to see your history!</p>
                    </div>
                  ) : (
                    history.map((item) => (
                      <motion.div
                        key={item.id}
                        layoutId={item.id}
                        onClick={() => onSelectItem(item)}
                        className="p-4 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all cursor-pointer flex items-center gap-4 group"
                      >
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-black border border-white/10 flex-shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold truncate">{item.name}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-orange-500 font-bold">{item.calories} kcal</span>
                            <span className="text-[10px] text-white/30 uppercase tracking-wider font-bold">
                              {new Date(item.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteItem(item.id);
                            }}
                            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors"
                            title="Delete scan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-colors" />
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-8"
                >
                  <div className="aspect-square rounded-[32px] overflow-hidden border border-white/10 bg-black relative">
                    <img src={selectedItem.image} alt={selectedItem.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-widest text-orange-400">
                        {selectedItem.confidenceLevel} Confidence
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-3xl font-black tracking-tighter mb-2">{selectedItem.name}</h3>
                    <p className="text-white/40 text-sm font-bold uppercase tracking-widest">Est. {selectedItem.estimatedPortion}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <NutrientCard icon={<Flame className="text-orange-500" />} label="Calories" value={`${selectedItem.calories} kcal`} />
                    <NutrientCard icon={<Zap className="text-blue-500" />} label="Protein" value={selectedItem.protein} />
                    <NutrientCard icon={<Droplets className="text-yellow-500" />} label="Fats" value={selectedItem.fats} />
                    <NutrientCard icon={<Wheat className="text-green-500" />} label="Carbs" value={selectedItem.carbs} />
                    <NutrientCard icon={<Candy className="text-pink-500" />} label="Sugar" value={selectedItem.sugar} />
                  </div>

                  <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-2 mb-4 text-sm font-bold text-white/60 uppercase tracking-widest">
                      <Info className="w-4 h-4" />
                      Key Ingredients
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedItem.ingredients.map((ing, i) => (
                        <span key={i} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm">
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
