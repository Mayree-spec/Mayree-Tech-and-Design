import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Briefcase,
  Package,
  Layers,
  MessageSquare,
  Users,
  Plus,
  Trash2,
  Edit3,
  Clock,
  CheckCircle2,
  LogOut,
  ExternalLink,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const PORTFOLIO_CATEGORIES = ['Web Development', 'Full-Stack App', 'Brand Identity', 'Graphic Design'];
const SERVICE_CATEGORIES = ['Web Development', 'Backend', 'Full-Stack', 'Design', 'Maintenance'];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('portfolio');
  const [loading, setLoading] = useState(true);

  // Data States
  const [stats, setStats] = useState({});
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [packages, setPackages] = useState([]);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Portfolio Form Modal State
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const [editingPortfolioId, setEditingPortfolioId] = useState(null);
  const [portfolioForm, setPortfolioForm] = useState({
    title: '',
    category: 'Web Development',
    description: '',
    coverImage: '',
    liveUrl: '',
    isFeatured: false,
  });

  // Package Form Modal State
  const [showPackageModal, setShowPackageModal] = useState(false);
  const [editingPackageId, setEditingPackageId] = useState(null);
  const [packageForm, setPackageForm] = useState({
    name: '',
    tag: '',
    featuresText: '',
    isFeatured: false,
    isComingSoon: false,
    displayOrder: 0,
  });

  // NEW: Core Service Form Modal State
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    category: 'Web Development',
    description: '',
    startingFrom: '',
    isActive: true,
    displayOrder: 0,
  });

  // Staff Creation State
  const [staffForm, setStaffForm] = useState({ fullName: '', email: '', password: '', role: 'STAFF' });
  const [feedback, setFeedback] = useState('');

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const loadAllAdminData = async () => {
    try {
      setLoading(true);
      const [overviewRes, portfolioRes, packagesRes, servicesRes, reviewsRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/portfolio'),
        api.get('/packages'),
        api.get('/services/all'),
        api.get('/reviews/all'),
      ]);
      setStats(overviewRes.data.stats);
      setProjects(overviewRes.data.projects);
      setUsers(overviewRes.data.users);
      setPortfolio(portfolioRes.data);
      setPackages(packagesRes.data);
      setServices(servicesRes.data);
      setReviews(reviewsRes.data);
    } catch (error) {
      console.error('Error loading admin dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // --- PORTFOLIO HANDLERS ---
  const openCreatePortfolio = () => {
    setEditingPortfolioId(null);
    setPortfolioForm({
      title: '',
      category: 'Web Development',
      description: '',
      coverImage: '',
      liveUrl: '',
      isFeatured: false,
    });
    setShowPortfolioModal(true);
  };

  const openEditPortfolio = (item) => {
    setEditingPortfolioId(item.id);
    setPortfolioForm({
      title: item.title,
      category: item.category,
      description: item.description,
      coverImage: item.coverImage,
      liveUrl: item.liveUrl || '',
      isFeatured: item.isFeatured,
    });
    setShowPortfolioModal(true);
  };

  const savePortfolioItem = async (e) => {
    e.preventDefault();
    try {
      if (editingPortfolioId) {
        await api.put(`/portfolio/${editingPortfolioId}`, portfolioForm);
        notify('Portfolio project updated.');
      } else {
        await api.post('/portfolio', portfolioForm);
        notify('New portfolio project published.');
      }
      setShowPortfolioModal(false);
      loadAllAdminData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving portfolio item');
    }
  };

  const deletePortfolioItem = async (id) => {
    if (!window.confirm('Delete this portfolio project permanently?')) return;
    try {
      await api.delete(`/portfolio/${id}`);
      notify('Portfolio project removed.');
      loadAllAdminData();
    } catch (error) {
      alert('Failed to delete portfolio item');
    }
  };

  // --- PACKAGE HANDLERS ---
  const openCreatePackage = () => {
    setEditingPackageId(null);
    setPackageForm({
      name: '',
      tag: '',
      featuresText: '',
      isFeatured: false,
      isComingSoon: false,
      displayOrder: packages.length + 1,
    });
    setShowPackageModal(true);
  };

  const openEditPackage = (pkg) => {
    setEditingPackageId(pkg.id);
    setPackageForm({
      name: pkg.name,
      tag: pkg.tag,
      featuresText: pkg.features.join('\n'),
      isFeatured: pkg.isFeatured,
      isComingSoon: pkg.isComingSoon,
      displayOrder: pkg.displayOrder,
    });
    setShowPackageModal(true);
  };

  const savePackageItem = async (e) => {
    e.preventDefault();
    const payload = {
      name: packageForm.name,
      tag: packageForm.tag,
      features: packageForm.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      isFeatured: packageForm.isFeatured,
      isComingSoon: packageForm.isComingSoon,
      displayOrder: Number(packageForm.displayOrder) || 0,
    };

    try {
      if (editingPackageId) {
        await api.put(`/packages/${editingPackageId}`, payload);
        notify('Studio package updated.');
      } else {
        await api.post('/packages', payload);
        notify('New studio package added.');
      }
      setShowPackageModal(false);
      loadAllAdminData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving package');
    }
  };

  const togglePackageComingSoon = async (pkg) => {
    try {
      await api.put(`/packages/${pkg.id}`, { isComingSoon: !pkg.isComingSoon });
      notify(
        !pkg.isComingSoon
          ? `"${pkg.name}" marked as Coming Soon.`
          : `"${pkg.name}" is now Live & Available.`
      );
      loadAllAdminData();
    } catch (error) {
      alert('Failed to toggle Coming Soon status');
    }
  };

  const deletePackageItem = async (id) => {
    if (!window.confirm('Delete this service package permanently?')) return;
    try {
      await api.delete(`/packages/${id}`);
      notify('Service package deleted.');
      loadAllAdminData();
    } catch (error) {
      alert('Failed to delete package');
    }
  };

  // --- NEW: CORE SERVICES HANDLERS ---
  const openCreateService = () => {
    setEditingServiceId(null);
    setServiceForm({
      name: '',
      category: 'Web Development',
      description: '',
      startingFrom: '',
      isActive: true,
      displayOrder: services.length + 1,
    });
    setShowServiceModal(true);
  };

  const openEditService = (srv) => {
    setEditingServiceId(srv.id);
    setServiceForm({
      name: srv.name,
      category: srv.category,
      description: srv.description,
      startingFrom: srv.startingFrom || '',
      isActive: srv.isActive,
      displayOrder: srv.displayOrder,
    });
    setShowServiceModal(true);
  };

  const saveServiceItem = async (e) => {
    e.preventDefault();
    try {
      if (editingServiceId) {
        await api.put(`/services/${editingServiceId}`, serviceForm);
        notify('Core service updated.');
      } else {
        await api.post('/services', serviceForm);
        notify('New core service added.');
      }
      setShowServiceModal(false);
      loadAllAdminData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving service');
    }
  };

  const toggleServiceActive = async (srv) => {
    try {
      await api.put(`/services/${srv.id}`, { ...srv, isActive: !srv.isActive });
      notify(`Service status updated.`);
      loadAllAdminData();
    } catch (error) {
      alert('Failed to update service status');
    }
  };

  const deleteServiceItem = async (id) => {
    if (!window.confirm('Delete this core service permanently?')) return;
    try {
      await api.delete(`/services/${id}`);
      notify('Core service deleted.');
      loadAllAdminData();
    } catch (error) {
      alert('Failed to delete service');
    }
  };

  // --- NEW: REVIEWS MODERATION HANDLERS ---
  const toggleReviewPublish = async (reviewId) => {
    try {
      await api.patch(`/reviews/${reviewId}/toggle-publish`);
      notify('Review visibility updated on Homepage.');
      loadAllAdminData();
    } catch (error) {
      alert('Failed to update review visibility');
    }
  };

  const deleteReviewItem = async (reviewId) => {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      notify('Review deleted.');
      loadAllAdminData();
    } catch (error) {
      alert('Failed to delete review');
    }
  };

  // --- PROJECT & STAFF HANDLERS ---
  const handleProjectUpdate = async (projectId, updates) => {
    try {
      await api.put(`/admin/projects/${projectId}`, updates);
      notify('Project assignment updated.');
      loadAllAdminData();
    } catch (error) {
      alert('Failed to update project');
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/staff', staffForm);
      setStaffForm({ fullName: '', email: '', password: '', role: 'STAFF' });
      notify('New team member account created.');
      loadAllAdminData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create staff account');
    }
  };

 const handleDeleteUser = async (userId, fullName) => {
    if (!window.confirm(`Are you sure you want to delete ${fullName}'s account?`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete user account');
    }
  };

  const handleReviewDecision = async (projectId, decision, finalDeliverableUrl = '') => {
    try {
      const { data } = await api.put(`/admin/projects/${projectId}/review`, {
        decision,
        finalDeliverableUrl,
      });
      setProjects((prev) => prev.map((p) => (p.id === data.id ? data : p)));
      notify('Project review status updated.');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update review status');
    }
  };

  const handleApproveUpdate = async (projectId, updateId) => {
    try {
      const { data } = await api.put(`/admin/updates/${updateId}/approve`);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                updates: (p.updates || []).map((u) => (u.id === updateId ? data : u)),
              }
            : p
        )
      );
      notify('Staff update approved.');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to approve update');
    }
  };

  const staffMembers = users.filter((u) => u.role === 'STAFF' || u.role === 'ADMIN');

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* SIDEBAR */}
      <aside className="w-full lg:w-72 bg-aubergine text-ivory flex flex-col justify-between p-6 shrink-0">
        <div>
          <div className="pb-6 border-b border-gold/20 flex items-center justify-between lg:block">
            <Link to="/">
              <BrandLogo compact />
            </Link>
            <span className="mt-3 inline-block text-[10px] uppercase tracking-[0.25em] text-gold font-semibold">
              Executive Admin CMS
            </span>
          </div>

          <nav className="mt-6 space-y-1.5">
            {[
              { id: 'services', label: 'Core Services Manager', icon: Layers },
              { id: 'portfolio', label: 'Selected Works CMS', icon: Briefcase },
              { id: 'packages', label: 'Studio Packages CMS', icon: Package },
              { id: 'reviews', label: 'Client Reviews CMS', icon: MessageSquare },
              { id: 'projects', label: 'Client Projects', icon: FolderKanban },
              { id: 'team', label: 'Team & Accounts', icon: Users },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                    activeTab === item.id
                      ? 'bg-gold text-aubergine font-semibold'
                      : 'text-ivory/80 hover:bg-aubergine-light hover:text-gold'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-gold/20 mt-8 space-y-3">
          <div className="text-xs text-ivory/70">
            Signed in as <strong className="text-ivory">{user?.fullName}</strong>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 text-center py-2 text-xs border border-gold/40 text-gold rounded hover:bg-gold/10 transition"
            >
              View Live Site
            </Link>
            <button
              onClick={handleLogout}
              className="p-2 text-ivory/70 hover:text-red-400 transition"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <main className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full">
        {/* Top Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-aubergine/10 shadow-sm">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Core Services</p>
            <p className="font-serif text-2xl text-aubergine font-semibold mt-1">
              {services.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-aubergine/10 shadow-sm">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Portfolio Works</p>
            <p className="font-serif text-2xl text-aubergine font-semibold mt-1">
              {portfolio.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-aubergine/10 shadow-sm">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Client Reviews</p>
            <p className="font-serif text-2xl text-aubergine font-semibold mt-1">
              {reviews.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-aubergine/10 shadow-sm">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Client Orders</p>
            <p className="font-serif text-2xl text-aubergine font-semibold mt-1">
              {stats.totalProjects || 0}
            </p>
          </div>
        </div>

        {feedback && (
          <div className="mb-6 px-4 py-3 rounded-lg bg-aubergine text-gold text-sm font-medium flex items-center gap-2 shadow">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-gray-500">Loading studio workspace...</div>
        ) : (
          <>
            {/* TAB 1: CORE SERVICES MANAGER */}
            {activeTab === 'services' && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h1 className="font-serif text-2xl text-aubergine">Core Services Manager</h1>
                    <p className="text-xs text-gray-500 mt-1">
                      Manage standard services rendered (Basic Frontend, Backend, Full-Stack, etc.) displayed on client portals.
                    </p>
                  </div>
                  <button
                    onClick={openCreateService}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-aubergine text-gold text-sm font-semibold rounded-lg hover:bg-aubergine-light transition shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Add Core Service
                  </button>
                </div>

                {services.length === 0 ? (
                  <div className="bg-white border border-dashed border-aubergine/20 rounded-xl p-12 text-center text-gray-500 text-sm">
                    No core services configured yet. Click "Add Core Service" to create your first offering.
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((srv) => (
                      <div
                        key={srv.id}
                        className="bg-white border border-aubergine/10 rounded-xl p-6 flex flex-col justify-between shadow-sm"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="text-[11px] uppercase tracking-wider font-semibold text-gold bg-aubergine px-2.5 py-0.5 rounded-full">
                              {srv.category}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                srv.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {srv.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>

                          <h3 className="font-serif text-lg text-aubergine font-semibold mb-2">
                            {srv.name}
                          </h3>
                          <p className="text-xs text-gray-600 leading-relaxed mb-4">
                            {srv.description}
                          </p>
                          {srv.startingFrom && (
                            <p className="text-xs font-medium text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg mb-4">
                              Starting from: <strong>{srv.startingFrom}</strong>
                            </p>
                          )}
                        </div>

                        <div className="pt-4 border-t border-aubergine/10 space-y-2.5">
                          <button
                            onClick={() => toggleServiceActive(srv)}
                            className="w-full py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                          >
                            {srv.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            {srv.isActive ? 'Hide from Clients' : 'Make Active'}
                          </button>
                          <div className="flex items-center justify-between pt-1">
                            <button
                              onClick={() => openEditService(srv)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-aubergine hover:text-gold transition"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                              onClick={() => deleteServiceItem(srv.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-800 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PORTFOLIO CMS */}
            {activeTab === 'portfolio' && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h1 className="font-serif text-2xl text-aubergine">Selected Works Manager</h1>
                    <p className="text-xs text-gray-500 mt-1">
                      Add new projects, edit details, or permanently delete items from your public portfolio.
                    </p>
                  </div>
                  <button
                    onClick={openCreatePortfolio}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-aubergine text-gold text-sm font-semibold rounded-lg hover:bg-aubergine-light transition shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Add New Work
                  </button>
                </div>

                {portfolio.length === 0 ? (
                  <div className="bg-white border border-dashed border-aubergine/20 rounded-xl p-12 text-center text-gray-500 text-sm">
                    No portfolio items published yet. Click "Add New Work" to showcase your first project.
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {portfolio.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white border border-aubergine/10 rounded-xl overflow-hidden flex flex-col justify-between shadow-sm"
                      >
                        <div>
                          <div className="aspect-video bg-aubergine-dark relative">
                            <img
                              src={item.coverImage}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-3 left-3 px-2.5 py-1 bg-aubergine/90 text-gold text-[10px] font-semibold rounded-full">
                              {item.category}
                            </span>
                            {item.isFeatured && (
                              <span className="absolute top-3 right-3 px-2.5 py-1 bg-gold text-aubergine text-[10px] font-bold rounded-full">
                                Featured
                              </span>
                            )}
                          </div>
                          <div className="p-5">
                            <h3 className="font-serif text-lg text-aubergine font-semibold">
                              {item.title}
                            </h3>
                            <p className="text-xs text-gray-600 mt-1.5 line-clamp-3">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <div className="px-5 py-3.5 bg-cream/60 border-t border-aubergine/10 flex items-center justify-between">
                          <button
                            onClick={() => openEditPortfolio(item)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-aubergine hover:text-gold transition"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => deletePortfolioItem(item.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-800 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: STUDIO PACKAGES CMS */}
            {activeTab === 'packages' && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h1 className="font-serif text-2xl text-aubergine">Signature Packages Manager</h1>
                    <p className="text-xs text-gray-500 mt-1">
                      Toggle "Coming Soon" status, add new tiers, edit deliverables, or delete existing packages.
                    </p>
                  </div>
                  <button
                    onClick={openCreatePackage}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-aubergine text-gold text-sm font-semibold rounded-lg hover:bg-aubergine-light transition shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Add Package
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  {packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="bg-white border border-aubergine/15 rounded-xl p-6 flex flex-col justify-between shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="text-[11px] uppercase tracking-wider font-semibold text-aubergine/60">
                            {pkg.tag}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              pkg.isComingSoon
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {pkg.isComingSoon ? 'Coming Soon' : 'Active'}
                          </span>
                        </div>

                        <h3 className="font-serif text-xl text-aubergine font-semibold mb-4">
                          {pkg.name}
                        </h3>

                        <ul className="space-y-2 text-xs text-gray-700 mb-6">
                          {pkg.features.map((feat, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-aubergine/10 space-y-2.5">
                        <button
                          onClick={() => togglePackageComingSoon(pkg)}
                          className={`w-full py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                            pkg.isComingSoon
                              ? 'bg-aubergine text-gold hover:bg-aubergine-light'
                              : 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {pkg.isComingSoon ? 'Set Package Live' : 'Set as "Coming Soon"'}
                        </button>

                        <div className="flex items-center justify-between pt-1">
                          <button
                            onClick={() => openEditPackage(pkg)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-aubergine hover:text-gold"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => deletePackageItem(pkg.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: CLIENT REVIEWS MODERATOR */}
            {activeTab === 'reviews' && (
              <div>
                <div className="mb-6">
                  <h1 className="font-serif text-2xl text-aubergine">Client Reviews Moderator</h1>
                  <p className="text-xs text-gray-500 mt-1">
                    Review submissions from clients. Toggle publication status to display them on the public homepage.
                  </p>
                </div>

                {reviews.length === 0 ? (
                  <div className="bg-white border border-aubergine/10 rounded-xl p-12 text-center text-sm text-gray-500">
                    No client reviews submitted yet. When clients leave feedback from their portal, they will appear here for moderation.
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-white border border-aubergine/10 rounded-xl p-6 flex flex-col justify-between shadow-sm"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-semibold text-amber-600">
                              {'★'.repeat(rev.rating)} ({rev.rating}/5)
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                rev.isApproved
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {rev.isApproved ? 'Published on Homepage' : 'Pending Approval'}
                            </span>
                          </div>

                          <p className="text-sm text-stone-700 italic mb-4">"{rev.comment}"</p>
                        </div>

                        <div className="pt-4 border-t border-stone-100">
                          <div className="mb-4">
                            <p className="font-medium text-stone-900 text-sm">{rev.clientName}</p>
                            {rev.companyName && (
                              <p className="text-xs text-stone-500">{rev.companyName}</p>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                            <button
                              onClick={() => toggleReviewPublish(rev.id)}
                              className={`text-xs font-semibold px-3 py-1.5 rounded transition ${
                                rev.isApproved
                                  ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              }`}
                            >
                              {rev.isApproved ? 'Unpublish' : 'Publish to Homepage'}
                            </button>
                            <button
                              onClick={() => deleteReviewItem(rev.id)}
                              className="text-xs font-semibold text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

           {/* TAB 5: CLIENT PROJECTS & STAFF ASSIGNMENT */}
            {activeTab === 'projects' && (
              <div>
                <h1 className="font-serif text-2xl text-aubergine mb-2">Client Project Requests</h1>
                <p className="text-xs text-gray-500 mb-6">
                  Assign incoming client briefs to staff members, manage payment status, and track delivery milestones.
                </p>

                {projects.length === 0 ? (
                  <div className="bg-white border border-aubergine/10 rounded-xl p-12 text-center text-sm text-gray-500">
                    No client project orders yet. Once clients register and submit a project brief, they will appear here.
                  </div>
                ) : (
                  <div className="bg-white border border-aubergine/10 rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-aubergine text-ivory text-xs uppercase">
                        <tr>
                          <th className="p-4">Project & Client</th>
                          <th className="p-4">Category / Service</th>
                          <th className="p-4">Assigned Staff</th>
                          <th className="p-4">Payment</th>
                          <th className="p-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {projects.map((proj) => (
                          <React.Fragment key={proj.id}>
                            <tr>
                              <td className="p-4">
                                <p className="font-semibold text-aubergine">{proj.title}</p>
                                <p className="text-xs text-gray-500">
                                  {proj.client?.fullName}{' '}
                                  {proj.client?.companyName ? `(${proj.client.companyName})` : ''}
                                </p>
                              </td>
                              <td className="p-4 text-xs font-medium text-stone-700">{proj.serviceType}</td>
                              <td className="p-4">
                                <select
                                  value={proj.assignedStaffId || proj.staffId || ''}
                                  onChange={(e) =>
                                    handleProjectUpdate(proj.id, { staffId: e.target.value })
                                  }
                                  className="border border-gray-300 rounded px-2.5 py-1.5 text-xs"
                                >
                                  <option value="">Unassigned</option>
                                  {staffMembers.map((st) => (
                                    <option key={st.id} value={st.id}>
                                      {st.fullName} ({st.role})
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-4">
                                <select
                                  value={proj.paymentStatus || 'UNPAID'}
                                  onChange={(e) =>
                                    handleProjectUpdate(proj.id, { paymentStatus: e.target.value })
                                  }
                                  className={`border rounded px-2.5 py-1.5 text-xs font-semibold ${
                                    proj.paymentStatus === 'PAID'
                                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                      : proj.paymentStatus === 'DEPOSIT_PAID'
                                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                                      : 'border-red-200 bg-red-50 text-red-700'
                                  }`}
                                >
                                  <option value="UNPAID">Unpaid</option>
                                  <option value="DEPOSIT_PAID">Deposit Paid</option>
                                  <option value="PAID">Paid</option>
                                </select>
                              </td>
                              <td className="p-4">
                                <select
                                  value={proj.status}
                                  onChange={(e) =>
                                    handleProjectUpdate(proj.id, { status: e.target.value })
                                  }
                                  className="border border-gray-300 rounded px-2.5 py-1.5 text-xs font-medium"
                                >
                                  <option value="PENDING_ASSIGNMENT">Pending Assignment</option>
                                  <option value="IN_PROGRESS">In Progress</option>
                                  <option value="ADMIN_REVIEW">Admin Review</option>
                                  <option value="CLIENT_REVIEW">Client Review</option>
                                  <option value="COMPLETED">Completed</option>
                                  <option value="CANCELLED">Cancelled</option>
                                </select>
                              </td>
                            </tr>

                            {proj.status === 'ADMIN_REVIEW' && (
                              <tr className="bg-purple-50/70">
                                <td colSpan={5} className="p-4">
                                  <div className="p-3.5 rounded-lg bg-purple-50 border border-purple-200 space-y-2">
                                    <p className="text-xs font-bold uppercase text-purple-900">
                                      Staff Submission Awaiting Review
                                    </p>

                                    {proj.updates?.[0] && (
                                      <div className="text-xs text-gray-800 space-y-1">
                                        <p className="font-medium">
                                          Note from {proj.updates[0].author?.fullName || 'Staff'}: {proj.updates[0].message}
                                        </p>
                                        {proj.updates[0].stagingUrl && (
                                          <p>
                                            Staging URL:{' '}
                                            <a
                                              href={proj.updates[0].stagingUrl}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="underline text-purple-900"
                                            >
                                              {proj.updates[0].stagingUrl}
                                            </a>
                                          </p>
                                        )}
                                        {proj.updates[0].attachmentUrl && (
                                          <p>
                                            Deliverable Link:{' '}
                                            <a
                                              href={proj.updates[0].attachmentUrl}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="underline text-purple-900"
                                            >
                                              {proj.updates[0].attachmentUrl}
                                            </a>
                                          </p>
                                        )}
                                      </div>
                                    )}

                                    <div className="flex flex-wrap gap-2 pt-1">
                                      {proj.updates?.[0] && !proj.updates[0].isApprovedByAdmin && (
                                        <button
                                          type="button"
                                          onClick={() => handleApproveUpdate(proj.id, proj.updates[0].id)}
                                          className="px-3 py-1.5 rounded bg-white border border-purple-300 text-purple-900 text-xs font-semibold hover:bg-purple-100 transition"
                                        >
                                          Approve Note
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleReviewDecision(
                                            proj.id,
                                            'APPROVE_FOR_CLIENT',
                                            proj.updates?.[0]?.attachmentUrl || proj.finalDeliverableUrl || ''
                                          )
                                        }
                                        className="px-3 py-1.5 rounded bg-indigo-700 text-white text-xs font-semibold hover:bg-indigo-800 transition"
                                      >
                                        Send to Client Review
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleReviewDecision(
                                            proj.id,
                                            'COMPLETE',
                                            proj.updates?.[0]?.attachmentUrl || proj.finalDeliverableUrl || ''
                                          )
                                        }
                                        className="px-3 py-1.5 rounded bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition"
                                      >
                                        Mark Completed
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleReviewDecision(proj.id, 'REQUEST_CHANGES')}
                                        className="px-3 py-1.5 rounded bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition"
                                      >
                                        Request Changes
                                      </button>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
            {/* TAB 6: TEAM & ACCOUNTS */}
            {activeTab === 'team' && (
              <div className="grid lg:grid-cols-12 gap-8">
                <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-aubergine/10 h-fit">
                  <h2 className="font-serif text-xl text-aubergine mb-1">Add Staff Member</h2>
                  <p className="text-xs text-gray-500 mb-5">
                    Create login credentials for developers or designers on your team.
                  </p>

                  <form onSubmit={handleCreateStaff} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-aubergine mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={staffForm.fullName}
                        onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })}
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-aubergine mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={staffForm.email}
                        onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-aubergine mb-1">
                        Temporary Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={staffForm.password}
                        onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-aubergine text-gold font-semibold text-sm rounded-lg hover:bg-aubergine-light transition"
                    >
                      Create Staff Account
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-aubergine/10">
                  <h2 className="font-serif text-xl text-aubergine mb-4">Registered Users</h2>
                  <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                    {users.map((u) => (
                      <div key={u.id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-aubergine">{u.fullName}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                              u.role === 'ADMIN'
                                ? 'bg-aubergine text-gold'
                                : u.role === 'STAFF'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {u.role}
                          </span>
                          {u.role !== 'ADMIN' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id, u.fullName)}
                              className="text-xs font-semibold text-red-600 hover:text-red-800 px-2 py-1 rounded hover:bg-red-50 transition"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* MODAL: ADD / EDIT CORE SERVICE */}
      {showServiceModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl text-aubergine">
                {editingServiceId ? 'Edit Core Service' : 'Add Core Service'}
              </h2>
              <button onClick={() => setShowServiceModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveServiceItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">Service Name *</label>
                <input
                  type="text"
                  required
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="e.g., Responsive Full-Stack Web Application"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">Category *</label>
                <select
                  value={serviceForm.category}
                  onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">Starting Price / Timeline (Optional)</label>
                <input
                  type="text"
                  value={serviceForm.startingFrom}
                  onChange={(e) => setServiceForm({ ...serviceForm, startingFrom: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="e.g., $500 or 2 Weeks"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Detail what is included in this service offering..."
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={serviceForm.isActive}
                  onChange={(e) => setServiceForm({ ...serviceForm, isActive: e.target.checked })}
                  className="w-4 h-4 text-aubergine rounded border-gray-300"
                />
                <label htmlFor="isActive" className="text-xs font-semibold text-aubergine cursor-pointer">
                  Visible on Client Portal / Public Offerings
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-aubergine text-gold rounded-lg text-xs font-semibold hover:bg-aubergine-light"
                >
                  {editingServiceId ? 'Save Changes' : 'Publish Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT PORTFOLIO PROJECT */}
      {showPortfolioModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl text-aubergine">
                {editingPortfolioId ? 'Edit Portfolio Work' : 'Add New Portfolio Work'}
              </h2>
              <button onClick={() => setShowPortfolioModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={savePortfolioItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  value={portfolioForm.title}
                  onChange={(e) => setPortfolioForm({ ...portfolioForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="e.g., Lagos Luxury Real Estate Platform"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">Category *</label>
                <select
                  value={portfolioForm.category}
                  onChange={(e) => setPortfolioForm({ ...portfolioForm, category: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  {PORTFOLIO_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">
                  Cover Image (Select from Gallery or System) *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setPortfolioForm((prev) => ({ ...prev, coverImage: reader.result }));
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="w-full text-xs file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-aubergine file:text-gold hover:file:bg-aubergine-light cursor-pointer"
                  required={!portfolioForm.coverImage}
                />
                {portfolioForm.coverImage && (
                  <div className="mt-3">
                    <img
                      src={portfolioForm.coverImage}
                      alt="Cover Preview"
                      className="h-28 w-full object-cover rounded-lg border border-aubergine/10 shadow-sm"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">
                  Live Project URL (Optional)
                </label>
                <input
                  type="text"
                  value={portfolioForm.liveUrl}
                  onChange={(e) => setPortfolioForm({ ...portfolioForm, liveUrl: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="https://yourproject.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={portfolioForm.description}
                  onChange={(e) => setPortfolioForm({ ...portfolioForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Brief overview of the design and technical deliverables..."
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPortfolioModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-aubergine text-gold rounded-lg text-xs font-semibold hover:bg-aubergine-light"
                >
                  {editingPortfolioId ? 'Save Changes' : 'Publish Work'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT PACKAGE */}
      {showPackageModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl text-aubergine">
                {editingPackageId ? 'Edit Signature Package' : 'Add Signature Package'}
              </h2>
              <button onClick={() => setShowPackageModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={savePackageItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">Package Name *</label>
                <input
                  type="text"
                  required
                  value={packageForm.name}
                  onChange={(e) => setPackageForm({ ...packageForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="e.g., Enterprise Full-Stack Ecosystem"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">Tag / Subtitle *</label>
                <input
                  type="text"
                  required
                  value={packageForm.tag}
                  onChange={(e) => setPackageForm({ ...packageForm, tag: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="e.g., Scalable Architecture & Custom DB"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aubergine mb-1">
                  Features (One feature per line) *
                </label>
                <textarea
                  rows={4}
                  required
                  value={packageForm.featuresText}
                  onChange={(e) => setPackageForm({ ...packageForm, featuresText: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm font-mono text-xs"
                  placeholder="Custom React Frontend&#10;Node.js & Express API&#10;PostgreSQL Database Integration"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPackageModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-aubergine text-gold rounded-lg text-xs font-semibold hover:bg-aubergine-light"
                >
                  {editingPackageId ? 'Save Changes' : 'Create Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}