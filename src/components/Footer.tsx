import React from 'react';
import { Scan, Twitter, Github, Instagram, Linkedin, ArrowRight, Flame, Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative mt-32 pb-12 overflow-hidden border-t border-white/5">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[300px] bg-orange-500/5 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 pt-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          {/* Brand Section */}
          <div className="col-span-1 lg:col-span-1 flex flex-col gap-6">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:rotate-6 transition-transform duration-500">
                <Scan className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
                NutriScan AI
              </span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed max-w-xs">
              Revolutionizing nutrition tracking with advanced AI vision. Scan your meals, understand your health, and achieve your goals.
            </p>
            <div className="flex gap-4">
              <SocialIcon icon={<Twitter className="w-5 h-5" />} href="#" />
              <SocialIcon icon={<Github className="w-5 h-5" />} href="#" />
              <SocialIcon icon={<Instagram className="w-5 h-5" />} href="#" />
              <SocialIcon icon={<Linkedin className="w-5 h-5" />} href="#" />
            </div>
          </div>

          {/* Links Sections */}
          <div className="flex flex-col gap-6">
            <h4 className="text-sm font-bold uppercase tracking-widest text-white/80">Product</h4>
            <ul className="flex flex-col gap-3">
              <FooterLink href="#scanner-section">Scanner</FooterLink>
              <FooterLink href="#features">Features</FooterLink>
              <FooterLink href="/how-it-works">How it Works</FooterLink>
              <FooterLink href="#">Mobile App</FooterLink>
            </ul>
          </div>

          <div className="flex flex-col gap-6">
            <h4 className="text-sm font-bold uppercase tracking-widest text-white/80">Company</h4>
            <ul className="flex flex-col gap-3">
              <FooterLink href="#">About Us</FooterLink>
              <FooterLink href="#">Careers</FooterLink>
              <FooterLink href="#">Privacy Policy</FooterLink>
              <FooterLink href="#">Terms of Service</FooterLink>
            </ul>
          </div>

          {/* Newsletter Section */}
          <div className="flex flex-col gap-6">
            <h4 className="text-sm font-bold uppercase tracking-widest text-white/80">Stay Updated</h4>
            <p className="text-white/40 text-sm">Get the latest AI nutrition tips and product updates.</p>
            <div className="relative group">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500/50 transition-all pr-12"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center hover:bg-orange-600 transition-colors">
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-white/20 text-xs font-medium">
            © 2026 NutriScan AI. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-white/20 text-xs">
            <span>Built with</span>
            <Flame className="w-3 h-3 text-orange-500" />
            <span>&</span>
            <Zap className="w-3 h-3 text-blue-500" />
            <span>by Gemini Vision</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ icon, href }: { icon: React.ReactNode, href: string }) {
  return (
    <a 
      href={href} 
      className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300"
    >
      {icon}
    </a>
  );
}

function FooterLink({ href, children }: { href: string, children: React.ReactNode }) {
  return (
    <li>
      <a 
        href={href} 
        className="text-white/40 hover:text-white text-sm transition-colors duration-300 flex items-center gap-2 group"
      >
        <div className="w-1.5 h-1.5 rounded-full bg-orange-500 scale-0 group-hover:scale-100 transition-transform duration-300" />
        {children}
      </a>
    </li>
  );
}
