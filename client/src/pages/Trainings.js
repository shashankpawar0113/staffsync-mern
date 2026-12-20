import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const EMPTY_TRAINING = {
  title: '',
  description: '',
  instructor: '',
  startDate: '',
  endDate: '',
  status: 'Upcoming',
  enrolledEmployees: [],
};

export default function Trainings() {
  const { user } = useAuth();
  const [trainings, setTrainings] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_TRAINING);

  const canManage = user.role === 'manager' || user.role === 'hr';

  const fetchTrainings = useCallback(async () => {
    setLoading(true);
    try {
      const requests = [api.get('/trainings')];
      if (canManage) {
        requests.push(api.get('/employees'));
      }
      const [tRes, eRes] = await Promise.all(requests);
      setTrainings(tRes.data);
      if (eRes) setEmployees(eRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    fetchTrainings();
  }, [fetchTrainings]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_TRAINING);
    setShowModal(true);
  };

  const openEdit = (t) => {
    setEditingId(t._id);
    setForm({
      title: t.title,
      description: t.description,
      instructor: t.instructor,
      startDate: t.startDate ? t.startDate.split('T')[0] : '',
      endDate: t.endDate ? t.endDate.split('T')[0] : '',
      status: t.status,
      enrolledEmployees: (t.enrolledEmployees || []).map((e) => e._id || e),
    });
    setShowModal(true);
  };

  const toggleEnroll = (empId) => {
    setForm((prev) => {
      const exists = prev.enrolledEmployees.includes(empId);
      return {
        ...prev,
        enrolledEmployees: exists
          ? prev.enrolledEmployees.filter((id) => id !== empId)
          : [...prev.enrolledEmployees, empId],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/trainings/${editingId}`, form);
      } else {
        await api.post('/trainings', form);
      }
      setShowModal(false);
      fetchTrainings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save training program');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete training "${title}"?`)) return;
    try {
      await api.delete(`/trainings/${id}`);
      fetchTrainings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete training');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Training &amp; Development</h4>
          <p className="text-muted small mb-0">
            {canManage
              ? 'Create training programs, enroll employees, and track completion'
              : 'Your assigned training & skill development programs'}
          </p>
        </div>
        {canManage && (
          <button className="btn btn-primary" onClick={openCreate}>
            <i className="bi bi-plus-circle me-2"></i>New Program
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : trainings.length === 0 ? (
        <div className="card card-modern p-4 text-center text-muted">
          No training programs available.
        </div>
      ) : (
        <div className="row g-3">
          {trainings.map((t) => (
            <div key={t._id} className="col-md-6 col-xl-4">
              <div className="card card-modern h-100">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span
                      className={`badge ${
                        t.status === 'Ongoing'
                          ? 'bg-success'
                          : t.status === 'Upcoming'
                          ? 'bg-primary'
                          : 'bg-secondary'
                      }`}
                    >
                      {t.status}
                    </span>
                    {canManage && (
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-outline-primary py-0 px-2"
                          onClick={() => openEdit(t)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger py-0 px-2"
                          onClick={() => handleDelete(t._id, t.title)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    )}
                  </div>

                  <h6 className="fw-bold mb-2">{t.title}</h6>
                  <p className="text-muted small flex-grow-1">{t.description}</p>

                  <div className="border-top pt-2 mt-2 small">
                    <div className="mb-1">
                      <i className="bi bi-person-video3 me-2 text-primary"></i>
                      <strong>Instructor:</strong> {t.instructor}
                    </div>
                    <div className="mb-1">
                      <i className="bi bi-calendar-range me-2 text-primary"></i>
                      {new Date(t.startDate).toLocaleDateString()} –{' '}
                      {new Date(t.endDate).toLocaleDateString()}
                    </div>
                    <div>
                      <i className="bi bi-people me-2 text-primary"></i>
                      <strong>Enrolled:</strong> {t.enrolledEmployees?.length || 0} employee(s)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <form onSubmit={handleSave}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    {editingId ? 'Edit Training Program' : 'Create Training Program'}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-8">
                      <label className="form-label small fw-semibold">Program Title *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Status</label>
                      <select
                        className="form-select"
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                      >
                        <option value="Upcoming">Upcoming</option>
                        <option value="Ongoing">Ongoing</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Description *</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        required
                      ></textarea>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Instructor *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={form.instructor}
                        onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Start Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={form.startDate}
                        onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">End Date *</label>
                      <input
                        type="date"
                        className="form-control"
                        value={form.endDate}
                        onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Enroll Employees</label>
                      <div
                        className="border rounded p-2"
                        style={{ maxHeight: '160px', overflowY: 'auto' }}
                      >
                        {employees.map((emp) => (
                          <div key={emp._id} className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`enroll-${emp._id}`}
                              checked={form.enrolledEmployees.includes(emp._id)}
                              onChange={() => toggleEnroll(emp._id)}
                            />
                            <label className="form-check-label small" htmlFor={`enroll-${emp._id}`}>
                              {emp.name} — <span className="text-muted">{emp.department}</span>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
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
                    {editingId ? 'Update Program' : 'Create Program'}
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
