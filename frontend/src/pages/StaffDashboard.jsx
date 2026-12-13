import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const STAGE_OPTIONS = [
  'Discovery',
  'Wireframing & UI/UX',
  'Frontend & Backend Build',
  'QA & Testing',
  'Staging Handover',
];

const STATUS_BADGES = {
  PENDING_ASSIGNMENT: 'bg-amber-100 text-amber-800',
  IN_PROGRESS: 'bg-blue-100 text-blue-800',
  ADMIN_REVIEW: 'bg-purple-100 text-purple-800',
  CLIENT_REVIEW: 'bg-indigo-100 text-indigo-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export default function StaffDashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [stage, setStage] = useState('Discovery');
  const [message, setMessage] = useState('');
  const [stagingUrl, setStagingUrl] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('mayree_user') || 'null');
    } catch {
      return null;
    }
  })();

  const fetchAssignedProjects = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/staff/projects');
      setProjects(data);
      if (data.length > 0) {
        const activeId = selectedProjectId || data[0].id;
        const current = data.find((p) => p.id === activeId) || data[0];
        setSelectedProjectId(current.id);
        setStage(current.stage || 'Discovery');
      }
    } catch (error) {
      setFeedback(error.response?.data?.message || 'Unable to load assigned projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedProjects();
  }, []);

  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) || projects[0] || null;

  const handleSelectProject = (project) => {
    setSelectedProjectId(project.id);
    setStage(project.stage || 'Discovery');
    setMessage('');
    setStagingUrl('');
    setAttachmentUrl('');
    setFeedback('');
  };

  const handlePostUpdate = async (e, submitForReview = false) => {
    e.preventDefault();
    if (!selectedProject) return;

    try {
      setSubmitting(true);
      setFeedback('');
      const { data } = await api.post(`/staff/projects/${selectedProject.id}/updates`, {
        message,
        stage,
        stagingUrl,
        attachmentUrl,
        submitForReview,
      });

      setProjects((prev) =>
        prev.map((p) => (p.id === data.project.id ? data.project : p))
      );
      setMessage('');
      setStagingUrl('');
      setAttachmentUrl('');
      setFeedback(
        submitForReview
          ? 'Deliverable submitted for Admin Review.'
          : 'Progress update posted.'
      );
    } catch (error) {
      setFeedback(error.response?.data?.message || 'Failed to submit update');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('mayree_token');
    localStorage.removeItem('mayree_user');
    navigate('/login');
  };

  const reviewCount = projects.filter((p) => p.status === 'ADMIN_REVIEW').length;
  const completedCount = projects.filter((p) => p.status === 'COMPLETED').length;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-gray-900 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#2A1426] text-white p-6 flex flex-col justify-between shrink-0">
        <div>
          <div className="border-b border-white/10 pb-5 mb-6">
            <p className="text-[11px] uppercase tracking-widest text-[#D4AF37] font-semibold">
              Mayree Tech & Designs
            </p>
            <h1 className="font-serif text-xl mt-1">Staff Workspace</h1>
          </div>

          <div className="space-y-2 text-sm">
            <div className="px-3.5 py-2.5 rounded-lg bg-white/10 text-[#D4AF37] font-medium">
              Assigned Projects ({projects.length})
            </div>
            <Link
              to="/"
              className="block px-3.5 py-2.5 rounded-lg text-white/80 hover:bg-white/5 hover:text-white transition"
            >
              View Live Site
            </Link>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 mt-8">
          <p className="text-xs text-white/60">Signed in as</p>
          <p className="text-sm font-semibold text-white truncate">
            {storedUser?.fullName || 'Team Member'}
          </p>
          <p className="text-[11px] text-[#D4AF37] uppercase mt-0.5">
            {storedUser?.role || 'STAFF'}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 w-full py-2 px-3 rounded-lg border border-white/20 text-xs font-semibold hover:bg-white/10 transition"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10">
        <div className="mb-8">
          <h2 className="font-serif text-2xl lg:text-3xl text-[#2A1426]">
            Assigned Client Projects
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Update project stages, log build notes, and submit deliverables for Admin review.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-[#2A1426]/10">
            <p className="text-xs text-gray-500 uppercase font-semibold">Assigned Projects</p>
            <p className="text-2xl font-serif text-[#2A1426] mt-1">{projects.length}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-[#2A1426]/10">
            <p className="text-xs text-gray-500 uppercase font-semibold">Awaiting Admin Review</p>
            <p className="text-2xl font-serif text-[#2A1426] mt-1">{reviewCount}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-[#2A1426]/10">
            <p className="text-xs text-gray-500 uppercase font-semibold">Completed</p>
            <p className="text-2xl font-serif text-[#2A1426] mt-1">{completedCount}</p>
          </div>
        </div>

        {loading ? (
          <div className="bg-white p-8 rounded-xl border border-[#2A1426]/10 text-sm text-gray-500">
            Loading your assigned projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-[#2A1426]/10 text-center">
            <p className="font-serif text-lg text-[#2A1426]">No projects assigned yet</p>
            <p className="text-sm text-gray-500 mt-1">
              Once an administrator assigns a client brief to your account, it will appear here.
            </p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8">
            {/* Project List */}
            <div className="lg:col-span-4 space-y-3">
              {projects.map((project) => {
                const isSelected = selectedProject?.id === project.id;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => handleSelectProject(project)}
                    className={`w-full text-left p-4 rounded-xl border transition ${
                      isSelected
                        ? 'bg-white border-[#2A1426] ring-1 ring-[#2A1426]'
                        : 'bg-white/80 border-[#2A1426]/10 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-sm text-[#2A1426]">{project.title}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                          STATUS_BADGES[project.status] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {project.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{project.serviceType}</p>
                    <p className="text-xs text-[#2A1426]/80 font-medium mt-2">
                      Client: {project.client?.fullName}
                      {project.client?.companyName ? ` (${project.client.companyName})` : ''}
                    </p>
                    <p className="text-[11px] text-[#D4AF37] font-semibold mt-1">
                      Stage: {project.stage}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selected Project Workspace */}
            {selectedProject && (
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white p-6 rounded-xl border border-[#2A1426]/10">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-gray-100">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                        {selectedProject.serviceType}
                      </span>
                      <h3 className="font-serif text-2xl text-[#2A1426] mt-0.5">
                        {selectedProject.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        Client: <span className="font-medium text-gray-700">{selectedProject.client?.fullName}</span>
                        {selectedProject.client?.email ? ` • ${selectedProject.client.email}` : ''}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        STATUS_BADGES[selectedProject.status] || 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {selectedProject.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="mt-4">
                    <h4 className="text-xs font-semibold uppercase text-gray-500 mb-1">
                      Project Brief
                    </h4>
                    <p className="text-sm text-gray-700 whitespace-pre-line">
                      {selectedProject.brief}
                    </p>
                  </div>

                  {/* Update & Review Form */}
                  <form onSubmit={(e) => handlePostUpdate(e, false)} className="mt-6 pt-6 border-t border-gray-100 space-y-4">
                    <h4 className="font-serif text-lg text-[#2A1426]">
                      Post Progress Update or Submit for Review
                    </h4>

                    {feedback && (
                      <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#2A1426]/15 text-xs font-medium text-[#2A1426]">
                        {feedback}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-[#2A1426] mb-1">
                        Current Milestone Stage
                      </label>
                      <select
                        value={stage}
                        onChange={(e) => setStage(e.target.value)}
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                      >
                        {STAGE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#2A1426] mb-1">
                          Staging / Preview URL (Optional)
                        </label>
                        <input
                          type="url"
                          placeholder="https://staging.example.com"
                          value={stagingUrl}
                          onChange={(e) => setStagingUrl(e.target.value)}
                          className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#2A1426] mb-1">
                          Deliverable / Asset Link (Optional)
                        </label>
                        <input
                          type="url"
                          placeholder="https://drive.google.com/..."
                          value={attachmentUrl}
                          onChange={(e) => setAttachmentUrl(e.target.value)}
                          className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#2A1426] mb-1">
                        Progress Note / Deliverable Summary *
                      </label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Describe what was completed, any blockers, or notes for the admin review..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-4 py-2.5 rounded-lg bg-[#2A1426] text-[#D4AF37] text-xs font-semibold hover:opacity-95 disabled:opacity-50 transition"
                      >
                        {submitting ? 'Saving...' : 'Post Progress Update'}
                      </button>
                      <button
                        type="button"
                        disabled={submitting || !message.trim()}
                        onClick={(e) => handlePostUpdate(e, true)}
                        className="px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#2A1426] text-xs font-bold hover:opacity-95 disabled:opacity-50 transition"
                      >
                        Submit for Admin Review
                      </button>
                    </div>
                  </form>
                </div>

                {/* Activity & Notes History */}
                <div className="bg-white p-6 rounded-xl border border-[#2A1426]/10">
                  <h4 className="font-serif text-lg text-[#2A1426] mb-4">
                    Project Updates & Notes
                  </h4>
                  {!selectedProject.updates || selectedProject.updates.length === 0 ? (
                    <p className="text-xs text-gray-500">No updates posted on this project yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {selectedProject.updates.map((upd) => (
                        <div
                          key={upd.id}
                          className="p-4 rounded-lg bg-[#FAF8F5] border border-gray-100"
                        >
                          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                            <span className="font-semibold text-[#2A1426]">
                              {upd.author?.fullName || 'Team Member'} ({upd.author?.role || 'STAFF'})
                            </span>
                            <span>{new Date(upd.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-sm text-gray-800">{upd.message}</p>
                          {upd.stagingUrl && (
                            <p className="text-xs mt-2">
                              Staging:{' '}
                              <a
                                href={upd.stagingUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#2A1426] underline"
                              >
                                {upd.stagingUrl}
                              </a>
                            </p>
                          )}
                          {upd.attachmentUrl && (
                            <p className="text-xs mt-1">
                              Deliverable:{' '}
                              <a
                                href={upd.attachmentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#2A1426] underline"
                              >
                                {upd.attachmentUrl}
                              </a>
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}