import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  PlusCircle,
  Star,
  CheckCircle2,
  LogOut,
  Send,
  AlertTriangle,
  Sparkles,
  Layers,
  Package,
  ExternalLink,
  RotateCcw,
  Lock,
  Unlock,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import ContactSection from '../../components/ContactSection';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const STAGES = ['Discovery', 'Design', 'Development', 'Review', 'Handover'];

function getEffectiveStageIndex(proj) {
  if (proj.status === 'COMPLETED') return 4; // Handover
  if (proj.status === 'CLIENT_REVIEW') return 3; // Review
  const idx = STAGES.indexOf(proj.stage);
  return idx === -1 ? 0 : idx;
}

function getPaymentBadgeStyle(paymentStatus) {
  switch (paymentStatus) {
    case 'PAID':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
    case 'DEPOSIT_PAID':
      return 'bg-amber-100 text-amber-900 border border-amber-300';
    default:
      return 'bg-red-50 text-red-700 border border-red-200';
  }
}

export default function ClientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('projects');
  const [loading, setLoading] = useState(true);
  const [clientData, setClientData] = useState(null);
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);

  // Client Review / Revision State
  const [revisionOpenId, setRevisionOpenId] = useState(null);
  const [revisionNote, setRevisionNote] = useState('');
  const [reviewActionLoading, setReviewActionLoading] = useState(false);

  // New Project Request Form
  const [projectForm, setProjectForm] = useState({
    title: '',
    serviceType: '',
    brief: '',
    budget: '',
  });
  const [submittingProject, setSubmittingProject] = useState(false);

  // Review Submission Form
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  const [feedback, setFeedback] = useState('');

  const notify = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 4000);
  };

  const loadClientPortal = async () => {
    try {
      setLoading(true);
      const [dashRes, srvRes, pkgRes] = await Promise.all([
        api.get('/client/dashboard'),
        api.get('/services'),
        api.get('/packages'),
      ]);
      setClientData(dashRes.data);
      setServices(srvRes.data);
      setPackages(pkgRes.data.filter((p) => !p.isComingSoon));
    } catch (error) {
      console.error('Error loading client portal:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClientPortal();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Client Approve or Request Revisions during CLIENT_REVIEW
  const handleClientReviewResponse = async (projectId, decision, note = '') => {
    try {
      setReviewActionLoading(true);
      await api.put(`/client/projects/${projectId}/review-response`, {
        decision, // 'APPROVE' | 'REQUEST_REVISIONS'
        note,
      });
      setRevisionOpenId(null);
      setRevisionNote('');
      notify(
        decision === 'APPROVE'
          ? 'Delivery approved! Your project is now marked as Completed.'
          : 'Revision request sent! Our team will update your project and share a new build.'
      );
      loadClientPortal();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          'Could not submit your review response. Please check that the backend review-response endpoint is active.'
      );
    } finally {
      setReviewActionLoading(false);
    }
  };

  // Submit New Project Request
  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    if (!projectForm.serviceType) {
      alert('Please select a Core Service or Studio Package.');
      return;
    }
    try {
      setSubmittingProject(true);
      await api.post('/client/projects', projectForm);
      setProjectForm({ title: '', serviceType: '', brief: '', budget: '' });
      notify('Project request submitted! Our studio team will review and assign it shortly.');
      setActiveTab('projects');
      loadClientPortal();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit project request');
    } finally {
      setSubmittingProject(false);
    }
  };

  // Submit Client Review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmittingReview(true);
      await api.post('/reviews', reviewForm);
      setReviewForm({ rating: 5, comment: '' });
      notify('Thank you! Your review has been sent to the studio for publishing.');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Post-Delivery Retention Decision
  const handleRetentionChoice = async (keepWorking) => {
    if (!keepWorking) {
      const confirmed = window.confirm(
        'Are you sure? Selecting NO will permanently delete your account, project history, and records from Mayree Tech & Designs.'
      );
      if (!confirmed) return;
    }

    try {
      const res = await api.post('/client/retention-decision', { keepWorking });
      if (res.data.deleted) {
        alert(res.data.message);
        logout();
        navigate('/');
      } else {
        notify(res.data.message);
        loadClientPortal();
      }
    } catch (error) {
      alert('Could not process your decision. Please try again.');
    }
  };

  const projects = clientData?.clientProjects || [];
  const hasCompletedProject = projects.some((p) => p.status === 'COMPLETED');
  const showRetentionPrompt = hasCompletedProject && clientData?.wantsToContinue === null;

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
              Client Executive Portal
            </span>
          </div>

          <nav className="mt-6 space-y-1.5">
            {[
              { id: 'projects', label: 'My Projects & Tracker', icon: FolderKanban },
              { id: 'new-request', label: 'Start a New Project', icon: PlusCircle },
              { id: 'review', label: 'Leave a Studio Review', icon: Star },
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
            Welcome, <strong className="text-ivory">{user?.fullName}</strong>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 text-center py-2 text-xs border border-gold/40 text-gold rounded hover:bg-gold/10 transition"
            >
              Homepage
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

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col justify-between">
        <div className="p-6 lg:p-10 max-w-6xl mx-auto w-full">
          {feedback && (
            <div className="mb-6 px-4 py-3 rounded-lg bg-aubergine text-gold text-sm font-medium flex items-center gap-2 shadow">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {/* POST-DELIVERY RETENTION PROMPT (FEATURE 1) */}
          {showRetentionPrompt && (
            <div className="mb-8 p-6 bg-white border-2 border-gold rounded-2xl shadow-md">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-amber-700 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-4 h-4" /> Project Delivered
                  </div>
                  <h2 className="font-serif text-xl text-aubergine font-semibold">
                    Do you want to keep working with Mayree Tech & Designs?
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 max-w-2xl">
                    Select <strong>Yes</strong> to keep your account, project files, and ongoing maintenance options active. Selecting <strong>No</strong> will permanently erase your account and records from our database.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => handleRetentionChoice(true)}
                    className="px-5 py-2.5 bg-aubergine text-gold text-xs sm:text-sm font-semibold rounded-lg hover:bg-aubergine-light transition"
                  >
                    Yes, Keep My Account
                  </button>
                  <button
                    onClick={() => handleRetentionChoice(false)}
                    className="px-5 py-2.5 bg-red-50 text-red-700 border border-red-200 text-xs sm:text-sm font-semibold rounded-lg hover:bg-red-100 transition flex items-center gap-1.5"
                  >
                    <AlertTriangle className="w-4 h-4" /> No, Delete Data
                  </button>
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center text-gray-500">Loading your client workspace...</div>
          ) : (
            <>
              {/* TAB 1: MY PROJECTS & LIVE TRACKER */}
              {activeTab === 'projects' && (
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h1 className="font-serif text-2xl text-aubergine">My Active & Past Projects</h1>
                      <p className="text-xs text-gray-500 mt-1">
                        Track real-time build stages, payment status, deliverables, and milestones.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('new-request')}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-aubergine text-gold text-sm font-semibold rounded-lg hover:bg-aubergine-light transition shrink-0"
                    >
                      <PlusCircle className="w-4 h-4" /> Request New Service
                    </button>
                  </div>

                  {projects.length === 0 ? (
                    <div className="bg-white border border-dashed border-aubergine/20 rounded-2xl p-12 text-center">
                      <p className="font-serif text-lg text-aubergine mb-2">No projects started yet</p>
                      <p className="text-xs text-gray-500 max-w-md mx-auto mb-6">
                        Explore our Core Services and Signature Packages to submit your first project brief.
                      </p>
                      <button
                        onClick={() => setActiveTab('new-request')}
                        className="px-6 py-2.5 bg-aubergine text-gold text-sm font-semibold rounded-lg hover:bg-aubergine-light transition"
                      >
                        Browse Services & Start Project
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {projects.map((proj) => {
                        const effectiveStageIndex = getEffectiveStageIndex(proj);
                        const activeStageLabel = STAGES[effectiveStageIndex];
                        const latestUpdate = proj.updates?.[0];
                        const stagingPreviewLink = latestUpdate?.stagingUrl || '';
                        const isPaid = proj.paymentStatus === 'PAID';
                        const unlockedDeliverableUrl = isPaid
                          ? proj.finalDeliverableUrl || latestUpdate?.attachmentUrl || ''
                          : '';

                        return (
                          <div
                            key={proj.id}
                            className="bg-white border border-aubergine/10 rounded-2xl p-6 shadow-sm"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                              <div>
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                                  {proj.serviceType}
                                </span>
                                <h3 className="font-serif text-xl text-aubergine font-semibold">
                                  {proj.title}
                                </h3>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getPaymentBadgeStyle(
                                    proj.paymentStatus
                                  )}`}
                                >
                                  Payment: {(proj.paymentStatus || 'UNPAID').replace('_', ' ')}
                                </span>
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                    proj.status === 'CLIENT_REVIEW'
                                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                      : proj.status === 'COMPLETED'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-aubergine/10 text-aubergine'
                                  }`}
                                >
                                  {proj.status.replace('_', ' ')}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs sm:text-sm text-gray-600 mt-4 mb-6">
                              {proj.brief}
                            </p>

                            {/* Visual Stage Bar */}
                            <div className="mb-6">
                              <p className="text-xs font-semibold text-aubergine mb-3">
                                Delivery Pipeline ({activeStageLabel})
                              </p>
                              <div className="grid grid-cols-5 gap-2">
                                {STAGES.map((stage, idx) => {
                                  const isDone = idx <= effectiveStageIndex;
                                  return (
                                    <div key={stage} className="text-center">
                                      <div
                                        className={`h-2 rounded-full mb-1.5 ${
                                          isDone ? 'bg-gold' : 'bg-gray-200'
                                        }`}
                                      />
                                      <span
                                        className={`text-[10px] sm:text-xs font-medium ${
                                          isDone ? 'text-aubergine font-semibold' : 'text-gray-400'
                                        }`}
                                      >
                                        {stage}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* CLIENT REVIEW ACTION PANEL */}
                            {proj.status === 'CLIENT_REVIEW' && (
                              <div className="mb-6 p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                  <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                                      Ready for Your Review
                                    </p>
                                    <p className="text-xs text-gray-700 mt-0.5">
                                      {latestUpdate?.message ||
                                        'Your build has been approved by the studio for your review. Inspect the staging preview and approve or request revisions.'}
                                    </p>
                                  </div>

                                  {stagingPreviewLink && (
                                    <a
                                      href={stagingPreviewLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100 transition shrink-0"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" /> Open Staging Preview
                                    </a>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                  <button
                                    type="button"
                                    disabled={reviewActionLoading}
                                    onClick={() => handleClientReviewResponse(proj.id, 'APPROVE')}
                                    className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition disabled:opacity-50"
                                  >
                                    Approve & Mark Completed
                                  </button>

                                  <button
                                    type="button"
                                    disabled={reviewActionLoading}
                                    onClick={() => {
                                      setRevisionOpenId(revisionOpenId === proj.id ? null : proj.id);
                                      setRevisionNote('');
                                    }}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-800 text-xs font-semibold hover:bg-gray-50 transition disabled:opacity-50"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" /> Request Revisions
                                  </button>
                                </div>

                                {revisionOpenId === proj.id && (
                                  <div className="pt-3 border-t border-amber-200/80 space-y-2.5">
                                    <label className="block text-xs font-semibold text-aubergine">
                                      What changes or adjustments would you like?
                                    </label>
                                    <textarea
                                      rows={3}
                                      value={revisionNote}
                                      onChange={(e) => setRevisionNote(e.target.value)}
                                      placeholder="Describe any visual, layout, or feature revisions needed..."
                                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs"
                                    />
                                    <button
                                      type="button"
                                      disabled={reviewActionLoading || !revisionNote.trim()}
                                      onClick={() =>
                                        handleClientReviewResponse(
                                          proj.id,
                                          'REQUEST_REVISIONS',
                                          revisionNote.trim()
                                        )
                                      }
                                      className="px-4 py-2 rounded-lg bg-aubergine text-gold text-xs font-semibold hover:bg-aubergine-light transition disabled:opacity-50"
                                    >
                                      Send Revision Request
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* CONDITIONAL FINAL DELIVERABLE UNLOCK CARD */}
                            {(isPaid || proj.hasLockedDeliverable || proj.status === 'COMPLETED') && (
                              <div
                                className={`mb-6 p-4 rounded-xl border ${
                                  isPaid && unlockedDeliverableUrl
                                    ? 'bg-emerald-50/70 border-emerald-200'
                                    : 'bg-stone-50 border-stone-200'
                                }`}
                              >
                                {isPaid && unlockedDeliverableUrl ? (
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="space-y-0.5">
                                      <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
                                        <Unlock className="w-3.5 h-3.5" /> Final Deliverable Unlocked
                                      </p>
                                      <p className="text-xs text-gray-700 break-all">
                                        {unlockedDeliverableUrl}
                                      </p>
                                    </div>
                                    <a
                                      href={unlockedDeliverableUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition shrink-0"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" /> Open Final Deliverable
                                    </a>
                                  </div>
                                ) : (
                                  <div className="flex items-start gap-2.5">
                                    <Lock className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                                    <div>
                                      <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                                        Final Deliverable Locked
                                      </p>
                                      <p className="text-xs text-gray-600 mt-0.5">
                                        Final handover links and repository/live assets unlock automatically once payment status is marked <strong>PAID</strong>.
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Approved Updates Feed */}
                            {proj.updates && proj.updates.length > 0 && (
                              <div className="bg-cream/60 rounded-xl p-4 border border-aubergine/10">
                                <p className="text-xs font-semibold text-aubergine mb-2">
                                  Latest Studio Updates
                                </p>
                                <div className="space-y-2">
                                  {proj.updates.map((upd) => (
                                    <div key={upd.id} className="text-xs text-gray-700">
                                      <p>{upd.message}</p>
                                      {upd.stagingUrl && (
                                        <a
                                          href={upd.stagingUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-amber-700 underline font-medium"
                                        >
                                          View Staging Preview
                                        </a>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: REQUEST NEW SERVICE OR SPECIAL PACKAGE (FEATURE 2) */}
              {activeTab === 'new-request' && (
                <div>
                  <div className="mb-6">
                    <h1 className="font-serif text-2xl text-aubergine">Start a New Project</h1>
                    <p className="text-xs text-gray-500 mt-1">
                      Select either a Core Service or a Signature Package below, then share your project brief.
                    </p>
                  </div>

                  {/* Step A: Choose Core Service or Special Package */}
                  <div className="space-y-8 mb-8">
                    {/* Core Services */}
                    <div>
                      <h2 className="flex items-center gap-2 font-serif text-lg text-aubergine mb-3">
                        <Layers className="w-4 h-4 text-gold" /> Core Agency Services
                      </h2>
                      {services.length === 0 ? (
                        <p className="text-xs text-gray-500">No core services listed yet.</p>
                      ) : (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {services.map((srv) => {
                            const isSelected = projectForm.serviceType === srv.name;
                            return (
                              <button
                                type="button"
                                key={srv.id}
                                onClick={() => setProjectForm({ ...projectForm, serviceType: srv.name })}
                                className={`text-left p-4 rounded-xl border transition ${
                                  isSelected
                                    ? 'bg-aubergine text-ivory border-gold ring-2 ring-gold'
                                    : 'bg-white text-stone-800 border-aubergine/15 hover:border-aubergine'
                                }`}
                              >
                                <span
                                  className={`text-[10px] uppercase tracking-wider font-bold ${
                                    isSelected ? 'text-gold' : 'text-amber-700'
                                  }`}
                                >
                                  {srv.category}
                                </span>
                                <h3 className="font-serif text-base font-semibold mt-1">{srv.name}</h3>
                                <p
                                  className={`text-xs mt-1.5 line-clamp-2 ${
                                    isSelected ? 'text-ivory/80' : 'text-gray-600'
                                  }`}
                                >
                                  {srv.description}
                                </p>
                                {srv.startingFrom && (
                                  <p
                                    className={`text-[11px] font-semibold mt-2 ${
                                      isSelected ? 'text-gold' : 'text-aubergine'
                                    }`}
                                  >
                                    From: {srv.startingFrom}
                                  </p>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Special Packages */}
                    {packages.length > 0 && (
                      <div>
                        <h2 className="flex items-center gap-2 font-serif text-lg text-aubergine mb-3">
                          <Package className="w-4 h-4 text-gold" /> Special Signature Packages
                        </h2>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {packages.map((pkg) => {
                            const label = `Package: ${pkg.name}`;
                            const isSelected = projectForm.serviceType === label;
                            return (
                              <button
                                type="button"
                                key={pkg.id}
                                onClick={() => setProjectForm({ ...projectForm, serviceType: label })}
                                className={`text-left p-4 rounded-xl border transition ${
                                  isSelected
                                    ? 'bg-aubergine text-ivory border-gold ring-2 ring-gold'
                                    : 'bg-white text-stone-800 border-aubergine/15 hover:border-aubergine'
                                }`}
                              >
                                <span
                                  className={`text-[10px] uppercase tracking-wider font-bold ${
                                    isSelected ? 'text-gold' : 'text-amber-700'
                                  }`}
                                >
                                  {pkg.tag}
                                </span>
                                <h3 className="font-serif text-base font-semibold mt-1">{pkg.name}</h3>
                                <ul
                                  className={`text-xs mt-2 space-y-1 ${
                                    isSelected ? 'text-ivory/80' : 'text-gray-600'
                                  }`}
                                >
                                  {pkg.features.slice(0, 3).map((f, i) => (
                                    <li key={i}>• {f}</li>
                                  ))}
                                </ul>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step B: Project Brief Form */}
                  <form
                    onSubmit={handleProjectSubmit}
                    className="bg-white p-6 sm:p-8 rounded-2xl border border-aubergine/10 shadow-sm max-w-2xl space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-aubergine mb-1">
                        Selected Service / Package *
                      </label>
                      <input
                        type="text"
                        readOnly
                        required
                        value={projectForm.serviceType}
                        placeholder="Click a service or package card above to select"
                        className="w-full px-3.5 py-2.5 bg-cream/60 border border-aubergine/20 rounded-lg text-sm font-medium text-aubergine"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-aubergine mb-1">
                        Project Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={projectForm.title}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                        placeholder="e.g., E-Commerce Storefront & Admin Dashboard"
                        className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-aubergine mb-1">
                        Estimated Budget (Optional)
                      </label>
                      <input
                        type="number"
                        value={projectForm.budget}
                        onChange={(e) => setProjectForm({ ...projectForm, budget: e.target.value })}
                        placeholder="e.g., 1500"
                        className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-aubergine mb-1">
                        Project Brief & Requirements *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={projectForm.brief}
                        onChange={(e) => setProjectForm({ ...projectForm, brief: e.target.value })}
                        placeholder="Describe your brand goals, pages/features needed, and preferred timeline..."
                        className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingProject}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-aubergine text-gold text-sm font-semibold rounded-lg hover:bg-aubergine-light transition disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      {submittingProject ? 'Submitting...' : 'Submit Project Brief'}
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 3: LEAVE A STUDIO REVIEW (FEATURE 4) */}
              {activeTab === 'review' && (
                <div className="max-w-xl">
                  <div className="mb-6">
                    <h1 className="font-serif text-2xl text-aubergine">Share Your Experience</h1>
                    <p className="text-xs text-gray-500 mt-1">
                      Leave a review about working with Mayree Tech & Designs. Approved reviews are featured on our homepage.
                    </p>
                  </div>

                  <form
                    onSubmit={handleReviewSubmit}
                    className="bg-white p-6 sm:p-8 rounded-2xl border border-aubergine/10 shadow-sm space-y-5"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-aubergine mb-2">
                        Rating
                      </label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            type="button"
                            key={num}
                            onClick={() => setReviewForm({ ...reviewForm, rating: num })}
                            className={`px-3.5 py-2 rounded-lg text-sm font-bold border transition ${
                              reviewForm.rating >= num
                                ? 'bg-gold text-aubergine border-gold'
                                : 'bg-stone-50 text-stone-400 border-stone-200'
                            }`}
                          >
                            {num} ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-aubergine mb-1">
                        Your Review *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                        placeholder="Tell us about the design quality, communication, and final delivery..."
                        className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="px-6 py-2.5 bg-aubergine text-gold text-sm font-semibold rounded-lg hover:bg-aubergine-light transition disabled:opacity-50"
                    >
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>

        {/* DIRECT CONTACT SECTION IN CLIENT PORTAL (FEATURE 3) */}
        <ContactSection compact />
      </main>
    </div>
  );
}