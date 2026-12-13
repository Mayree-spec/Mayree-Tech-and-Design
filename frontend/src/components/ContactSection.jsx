import React from 'react';
import { Mail, MessageCircle, ArrowUpRight, Code2, Briefcase } from 'lucide-react';

export default function ContactSection({ compact = false }) {
  const COMPANY_EMAIL = 'mayreegoodlivingltd@gmail.com';
  const WHATSAPP_NUMBER = '2347068106004';
  const WHATSAPP_DISPLAY = '0706 810 6004';
  const GITHUB_URL = 'https://github.com/Mayree-spec';
  const LINKEDIN_URL = 'https://www.linkedin.com/in/ilerioluwa-moritiwon-252aa23b3/';

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello Mayree Tech & Designs! I would like to discuss a project.'
  )}`;

  return (
    <section
      id="contact"
      className={`w-full ${compact ? 'py-8 px-4 sm:px-6' : 'py-16 px-4 sm:px-8 lg:px-16'} bg-stone-50 border-t border-stone-200`}
    >
      <div className="max-w-5xl mx-auto text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-amber-700 font-semibold mb-2">
          Direct Concierge
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-stone-900 mb-3">
          Connect Directly With Our Studio
        </h2>
        <p className="text-sm sm:text-base text-stone-600 max-w-2xl mx-auto mb-8">
          Have questions about a custom build, ongoing maintenance, or project specifications? Reach out directly via email or WhatsApp.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-2xl mx-auto">
          {/* Email Card */}
          <a
            href={`mailto:${COMPANY_EMAIL}?subject=Project%20Inquiry%20-%20Mayree%20Tech%20%26%20Designs`}
            className="flex items-center justify-between p-5 bg-white border border-stone-200 rounded-xl shadow-sm hover:border-stone-900 transition group text-left"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-11 h-11 rounded-full bg-stone-100 flex items-center justify-center text-stone-800 shrink-0 group-hover:bg-stone-900 group-hover:text-white transition">
                <Mail className="w-5 h-5" />
              </div>
              <div className="truncate">
                <span className="block text-xs uppercase tracking-wider text-stone-400">
                  Official Email
                </span>
                <span className="block text-sm sm:text-base font-medium text-stone-900 truncate">
                  {COMPANY_EMAIL}
                </span>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-stone-400 group-hover:text-stone-900 shrink-0 ml-2" />
          </a>

          {/* WhatsApp Card */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-5 bg-white border border-stone-200 rounded-xl shadow-sm hover:border-emerald-700 transition group text-left"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-11 h-11 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-700 shrink-0 group-hover:bg-emerald-700 group-hover:text-white transition">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs uppercase tracking-wider text-stone-400">
                  WhatsApp Direct
                </span>
                <span className="block text-sm sm:text-base font-medium text-stone-900">
                  {WHATSAPP_DISPLAY}
                </span>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-stone-400 group-hover:text-emerald-700 shrink-0 ml-2" />
          </a>
        </div>

        {/* Social Links Bar (GitHub & LinkedIn) */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-stone-200 text-xs sm:text-sm font-medium text-stone-700 hover:border-stone-900 hover:text-stone-900 transition"
          >
            <Code2 className="w-4 h-4" />
            GitHub
            <ArrowUpRight className="w-3.5 h-3.5 text-stone-400" />
          </a>

          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-stone-200 text-xs sm:text-sm font-medium text-stone-700 hover:border-stone-900 hover:text-stone-900 transition"
          >
            <Briefcase className="w-4 h-4" />
            LinkedIn
            <ArrowUpRight className="w-3.5 h-3.5 text-stone-400" />
          </a>
        </div>
      </div>
    </section>
  );
}