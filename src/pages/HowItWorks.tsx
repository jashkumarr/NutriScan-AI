import React from 'react';
import { motion } from 'motion/react';
import { Camera, Cpu, BarChart3, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';

export default function HowItWorks() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-orange-500/30 overflow-x-hidden flex flex-col items-center justify-start md:justify-center p-6 pt-24 md:pt-12 relative">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute inset-0 bg-scanner-overlay" />
        <div className="glow-blob w-[800px] h-[800px] bg-orange-500/5 top-[-300px] left-[-300px]" />
        <div className="glow-blob w-[1000px] h-[1000px] bg-blue-500/5 bottom-[-400px] right-[-400px]" />
      </div>

      <div className="w-full max-w-5xl mx-auto flex flex-col">
        <div className="w-full flex justify-start mb-8 md:mb-12">
          <motion.button 
            onClick={() => navigate('/')}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-bold text-sm">Back to Home</span>
          </motion.button>
        </div>

        <div className="text-center mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent"
          >
            How It Works
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/60 text-xl max-w-2xl mx-auto"
          >
            Experience the power of AI nutrition in three simple steps. Our advanced vision system makes tracking your diet effortless.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Progression Lines (Desktop) */}
          <div className="hidden md:block absolute top-24 left-[15%] right-[15%] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          <StepCard 
            number="1"
            icon={<Camera className="w-10 h-10 text-orange-500" />}
            title="Capture Food"
            desc="Use your camera or upload an image of any meal. Our AI works best with clear, well-lit photos."
            delay={0.2}
          />
          <StepCard 
            number="2"
            icon={<Cpu className="w-10 h-10 text-blue-500" />}
            title="AI Analysis"
            desc="Gemini AI detects nutrition, ingredients, and portion sizes instantly using state-of-the-art vision models."
            delay={0.3}
          />
          <StepCard 
            number="3"
            icon={<BarChart3 className="w-10 h-10 text-green-500" />}
            title="Get Results"
            desc="Calories, protein, and detailed macros are displayed in a clean, easy-to-read dashboard."
            delay={0.4}
          />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-20 flex justify-center"
        >
          <button 
            onClick={() => navigate('/')}
            className="px-12 py-5 bg-orange-500 text-white rounded-2xl font-bold text-lg hover:bg-orange-600 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-orange-500/20"
          >
            Start Scanning Now
          </button>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}

function StepCard({ number, icon, title, desc, delay }: { number: string, icon: React.ReactNode, title: string, desc: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="relative p-8 rounded-[32px] bg-white/5 border border-white/10 backdrop-blur-sm flex flex-col items-center text-center group hover:bg-white/10 transition-all"
    >
      <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-white text-black font-bold flex items-center justify-center shadow-lg">
        {number}
      </div>
      <div className="mb-6 p-4 rounded-2xl bg-white/5 group-hover:scale-110 transition-transform duration-500">
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-4">{title}</h3>
      <p className="text-white/50 leading-relaxed">{desc}</p>
    </motion.div>
  );
}
