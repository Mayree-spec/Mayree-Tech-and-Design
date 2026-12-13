import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Palette,
  Layers,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  Briefcase,
  Mail,
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import BrandLogo from '../../components/BrandLogo';
import ReviewsShowcase from '../../components/ReviewsShowcase';
import ContactSection from '../../components/ContactSection';
import api from '../../api/axios';

const CATEGORIES = ['All', 'Web Development', 'Full-Stack App', 'Brand Identity', 'Graphic Design'];

const SOCIAL_LINKS = {
  github: 'https://github.com/Mayree-spec',
  linkedin: 'https://www.linkedin.com/in/ilerioluwa-moritiwon-252aa23b3/',
  email: 'mayreegoodlivingltd@gmail.com',
};

const DEFAULT_CAPABILITIES = [
  {
    id: 'default-1',
    category: 'Web Development',
    name: 'Frontend & Web Design',
    description:
      'Fast, mobile-responsive landing pages, portfolios, and corporate websites built with clean modern architecture.',
  },
  {
    id: 'default-2',
    category: 'Full-Stack',
    name: 'Full-Stack Applications',
    description:
      'Custom dashboards, client portals, REST APIs, database systems, and payment integrations tailored to your workflow.',
  },
  {
    id: 'default-3',
    category: 'Design',
    name: 'Brand Identity & Graphics',
    description:
      'Logo suites, typography and color systems, social media kits, pitch decks, and print collateral.',
  },
  {
    id: 'default-4',
    category: 'Maintenance',
    name: 'Website Maintenance',
    description:
      'Dedicated monthly care plans covering updates, performance monitoring, content edits, and technical support.',
  },
];

export default function HomePage() {
  const [portfolio, setPortfolio] = useState([]);
  const [packages, setPackages] = useState([]);
  const [services, setServices] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);

  useEffect(() => {
    const loadContent = async () => {
      try {
        setLoadingPortfolio(true);
        const [portfolioRes, packagesRes, servicesRes] = await Promise.all([
          api.get('/portfolio', {
            params: activeCategory !== 'All' ? { category: activeCategory } : {},
          }),
          api.get('/packages'),
          api.get('/services'),
        ]);
        setPortfolio(portfolioRes.data);
        setPackages(packagesRes.data);
        setServices(servicesRes.data);
      } catch (err) {
        console.error('Failed to load storefront content:', err);
      } finally {
        setLoadingPortfolio(false);
      }
    };
    loadContent();
  }, [activeCategory]);

  const displayedWorks =
    activeCategory === 'All'
      ? portfolio
      : portfolio.filter((item) => item.category === activeCategory);

  const displayedServices = services.length > 0 ? services : DEFAULT_CAPABILITIES;

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Full-Stack':
      case 'Backend':
        return Layers;
      case 'Design':
        return Palette;
      case 'Maintenance':
        return ShieldCheck;
      default:
        return Code2;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-[#1F1A24]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative bg-aubergine text-ivory py-20 sm:py-24 lg:py-32 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gold/30 bg-aubergine-light text-gold text-xs tracking-[0.2em] uppercase">
              Digital Engineering & Visual Identity
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl leading-tight text-ivory">
              Crafting Refined Web Platforms & Distinctive Brands.
            </h1>

            <p className="text-ivory/80 text-base sm:text-lg max-w-2xl leading-relaxed">
              Mayree Tech & Designs partners with ambitious founders and businesses to build
              scalable frontend and full-stack web applications, cohesive brand identities, and
              long-term website maintenance.
            </p>

            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-gold text-aubergine font-semibold rounded hover:bg-gold-light transition"
              >
                Order A Service
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#portfolio"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-gold/40 text-ivory rounded hover:border-gold hover:text-gold transition"
              >
                Explore Our Work
              </a>
            </div>

            {/* Founder / Studio Social Links */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-ivory/75">
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold transition"
              >
                <Code2 className="w-4 h-4 text-gold" />
                <span>GitHub</span>
              </a>
              <span className="text-gold/30">•</span>
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold transition"
              >
                <Briefcase className="w-4 h-4 text-gold" />
                <span>LinkedIn</span>
              </a>
              <span className="text-gold/30">•</span>
              <a
                href={`mailto:${SOCIAL_LINKS.email}`}
                className="inline-flex items-center gap-2 hover:text-gold transition"
              >
                <Mail className="w-4 h-4 text-gold" />
                <span>{SOCIAL_LINKS.email}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm bg-aubergine-dark border border-gold/30 rounded-2xl p-8 sm:p-10 shadow-2xl flex flex-col items-center text-center">
              <BrandLogo />
              <div className="w-full border-t border-gold/15 mt-8 pt-6 grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="font-serif text-xl text-gold">Web</p>
                  <p className="text-[11px] text-ivory/65 uppercase tracking-wider mt-1">Full-Stack</p>
                </div>
                <div>
                  <p className="font-serif text-xl text-gold">Brand</p>
                  <p className="text-[11px] text-ivory/65 uppercase tracking-wider mt-1">Identity</p>
                </div>
                <div>
                  <p className="font-serif text-xl text-gold">Care</p>
                  <p className="text-[11px] text-ivory/65 uppercase tracking-wider mt-1">Retainers</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC CORE SERVICES (ADMIN-CONTROLLED) */}
      <section id="services" className="py-20 px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs uppercase tracking-[0.25em] text-aubergine/70 font-semibold">
            Capabilities
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-aubergine mt-2">
            End-to-End Digital & Design Services
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayedServices.map((service) => {
            const Icon = getCategoryIcon(service.category);
            return (
              <div
                key={service.id}
                className="bg-white border border-aubergine/10 rounded-xl p-7 hover:border-gold transition shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-lg bg-aubergine text-gold flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-amber-700">
                    {service.category}
                  </span>
                  <h3 className="font-serif text-lg font-semibold text-aubergine mt-1 mb-2">
                    {service.name}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{service.description}</p>
                </div>

                {service.startingFrom && (
                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-500">Starting from</span>
                    <span className="font-semibold text-aubergine">{service.startingFrom}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* DYNAMIC PORTFOLIO SHOWCASE */}
      <section id="portfolio" className="py-20 px-6 bg-white border-y border-aubergine/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
                Curated Showcase
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-aubergine mt-2">
                Selected Works
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition ${
                    activeCategory === category
                      ? 'bg-aubergine text-gold'
                      : 'bg-cream text-aubergine hover:bg-aubergine/10'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {loadingPortfolio ? (
            <div className="text-center py-16 text-gray-500">Loading portfolio projects...</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedWorks.map((work) => (
                <article
                  key={work.id}
                  className="group bg-cream border border-aubergine/10 rounded-xl overflow-hidden flex flex-col justify-between hover:shadow-lg transition"
                >
                  <div>
                    <div className="aspect-video bg-aubergine-dark overflow-hidden relative">
                      <img
                        src={work.coverImage}
                        alt={work.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 bg-aubergine/90 text-gold text-[11px] font-medium rounded-full">
                        {work.category}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="font-serif text-xl text-aubergine font-semibold">
                        {work.title}
                      </h3>
                      <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                        {work.description}
                      </p>
                    </div>
                  </div>

                  {work.liveUrl && work.liveUrl !== '#' && (
                    <div className="px-6 pb-6">
                      <a
                        href={work.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-aubergine hover:text-gold transition"
                      >
                        View Live Reference <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SERVICE PACKAGES */}
      <section id="packages" className="py-20 px-6 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs uppercase tracking-[0.25em] text-aubergine/70 font-semibold">
            Structured Engagement
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-aubergine mt-2">
            Signature Studio Packages
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-2xl p-8 flex flex-col justify-between border relative ${
                pkg.isFeatured
                  ? 'bg-aubergine text-ivory border-gold shadow-xl'
                  : 'bg-white text-aubergine border-aubergine/15'
              }`}
            >
              {pkg.isComingSoon && (
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-gold text-aubergine">
                  Coming Soon
                </span>
              )}

              <div>
                <span
                  className={`text-xs uppercase tracking-widest font-semibold ${
                    pkg.isFeatured ? 'text-gold' : 'text-aubergine/60'
                  }`}
                >
                  {pkg.tag}
                </span>
                <h3 className="font-serif text-2xl mt-2 mb-6">{pkg.name}</h3>
                <ul className="space-y-3 text-sm">
                  {pkg.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          pkg.isFeatured ? 'text-gold' : 'text-aubergine'
                        }`}
                      />
                      <span className={pkg.isFeatured ? 'text-ivory/85' : 'text-gray-700'}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {pkg.isComingSoon ? (
                <button
                  disabled
                  className="mt-8 w-full py-3 rounded font-semibold text-sm bg-gray-200 text-gray-500 cursor-not-allowed"
                >
                  Coming Soon
                </button>
              ) : (
                <Link
                  to="/register"
                  className={`mt-8 block text-center py-3 rounded font-semibold text-sm transition ${
                    pkg.isFeatured
                      ? 'bg-gold text-aubergine hover:bg-gold-light'
                      : 'bg-aubergine text-ivory hover:bg-aubergine-light'
                  }`}
                >
                  Request This Package
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ADMIN-APPROVED CLIENT REVIEWS */}
      <ReviewsShowcase />

      {/* DIRECT CONCIERGE CONTACT (EMAIL, WHATSAPP, GITHUB & LINKEDIN) */}
      <ContactSection />

      {/* FOOTER */}
      <footer className="bg-aubergine-dark text-ivory/75 py-14 px-6 border-t border-gold/20 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <BrandLogo compact />

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs">
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-ivory/80 hover:text-gold transition"
            >
              <Code2 className="w-4 h-4" />
              GitHub
            </a>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-ivory/80 hover:text-gold transition"
            >
              <Briefcase className="w-4 h-4" />
              LinkedIn
            </a>
            <a
              href={`mailto:${SOCIAL_LINKS.email}`}
              className="inline-flex items-center gap-1.5 text-ivory/80 hover:text-gold transition"
            >
              <Mail className="w-4 h-4" />
              {SOCIAL_LINKS.email}
            </a>
          </div>

          <p className="text-xs text-center md:text-right">
            © {new Date().getFullYear()} Mayree Tech & Designs. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}