import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Announcements() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'General', content: '' });

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/announcements');
      setAnnouncements(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/announcements', form);
      setShowModal(false);
      setForm({ title: '', category: 'General', content: '' });
      fetchAnnouncements();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post announcement');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      fetchAnnouncements();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const categoryBadge = (cat) => {
    switch (cat) {
      case 'Urgent':
        return 'bg-danger';
      case 'Policy':
        return 'bg-warning text-dark';
      case 'Event':
        return 'bg-info text-dark';
      default:
        return 'bg-primary';
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Company Announcements</h4>
          <p className="text-muted small mb-0">Official news, policy updates, and company events</p>
        </div>
        {user.role === 'hr' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="bi bi-megaphone me-2"></i>Post Announcement
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : announcements.length === 0 ? (
        <div className="card card-modern p-4 text-center text-muted">
          No announcements posted yet.
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {announcements.map((a) => (
            <div key={a._id} className="card card-modern">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className={`badge ${categoryBadge(a.category)}`}>{a.category}</span>
                    <h5 className="fw-bold mb-0">{a.title}</h5>
                  </div>
                  {user.role === 'hr' && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(a._id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  )}
                </div>
                <p className="mb-2 text-secondary">{a.content}</p>
                <small className="text-muted">
                  Posted by <strong>{a.author?.name || 'HR Team'}</strong> on{' '}
                  {new Date(a.createdAt).toLocaleDateString()}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <form onSubmit={handleCreate}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Post Company Announcement</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Category</label>
                    <select
                      className="form-select"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      <option value="General">General</option>
                      <option value="Policy">Policy</option>
                      <option value="Event">Event</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Content *</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                      required
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Publish Announcement
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
