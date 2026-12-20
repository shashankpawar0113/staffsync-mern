import React, { useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    emergencyContact: user?.emergencyContact || '',
    skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const { data } = await api.put('/auth/profile', form);
      setUser(data.user);
      localStorage.setItem('staffsync_user', JSON.stringify(data.user));
      setMessage('Profile updated successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="mb-4">
          <h4 className="fw-bold mb-1">My Profile</h4>
          <p className="text-muted small mb-0">View and update your personal contact records &amp; skills</p>
        </div>

        <div className="card card-modern">
          <div className="card-body p-4">
            {message && (
              <div className="alert alert-success py-2 small d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill"></i>
                <span>{message}</span>
              </div>
            )}

            <div className="row g-3 mb-4 pb-3 border-bottom">
              <div className="col-sm-6">
                <div className="text-muted small">Email</div>
                <div className="fw-semibold">{user?.email}</div>
              </div>
              <div className="col-sm-6">
                <div className="text-muted small">Department &amp; Designation</div>
                <div className="fw-semibold">
                  {user?.department} &bull; {user?.designation}
                </div>
              </div>
              <div className="col-sm-6">
                <div className="text-muted small">Role</div>
                <span className="badge bg-primary-subtle text-primary text-uppercase">
                  {user?.role}
                </span>
              </div>
              <div className="col-sm-6">
                <div className="text-muted small">Join Date</div>
                <div className="fw-semibold">
                  {user?.joinDate ? new Date(user.joinDate).toLocaleDateString() : '-'}
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Phone Number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Home Address</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Emergency Contact</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Name & Phone"
                    value={form.emergencyContact}
                    onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Skills (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="React, Node.js, Leadership"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  />
                </div>
              </div>

              <div className="mt-4">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
