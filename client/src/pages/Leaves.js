import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Leaves() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // Employee apply form
  const [showApply, setShowApply] = useState(false);
  const [applyForm, setApplyForm] = useState({
    leaveType: 'Casual',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [applyError, setApplyError] = useState('');

  // HR/Manager review modal
  const [reviewModal, setReviewModal] = useState(null); // { leave, status }
  const [remarks, setRemarks] = useState('');

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/leaves', {
        params: statusFilter !== 'All' ? { status: statusFilter } : {},
      });
      setLeaves(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplyError('');
    try {
      await api.post('/leaves', applyForm);
      setShowApply(false);
      setApplyForm({ leaveType: 'Casual', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (err) {
      setApplyError(err.response?.data?.message || 'Failed to submit leave request');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/leaves/${reviewModal.leave._id}/status`, {
        status: reviewModal.status,
        remarks,
      });
      setReviewModal(null);
      setRemarks('');
      fetchLeaves();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  const canApprove = user.role === 'hr' || user.role === 'manager';

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Leave Management</h4>
          <p className="text-muted small mb-0">
            {canApprove
              ? 'Review and approve or reject employee leave requests'
              : 'Apply for leave and track your approval status'}
          </p>
        </div>
        <div className="d-flex gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: '160px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">Status: All</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          {user.role === 'employee' && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowApply(true)}>
              <i className="bi bi-plus-circle me-1"></i>Apply Leave
            </button>
          )}
        </div>
      </div>

      <div className="card card-modern">
        <div className="card-body">
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary"></div>
            </div>
          ) : leaves.length === 0 ? (
            <p className="text-muted text-center py-4 mb-0">No leave requests found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    {canApprove && <th>Employee</th>}
                    <th>Type</th>
                    <th>Duration</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Remarks</th>
                    {canApprove && <th className="text-end">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((l) => (
                    <tr key={l._id}>
                      {canApprove && (
                        <td>
                          <div className="fw-semibold">{l.employee?.name}</div>
                          <small className="text-muted">{l.employee?.department}</small>
                        </td>
                      )}
                      <td>
                        <span className="badge bg-info-subtle text-info-emphasis">
                          {l.leaveType}
                        </span>
                      </td>
                      <td className="small">
                        {new Date(l.startDate).toLocaleDateString()} –{' '}
                        {new Date(l.endDate).toLocaleDateString()}
                      </td>
                      <td className="small">{l.reason}</td>
                      <td>
                        <span
                          className={`badge ${
                            l.status === 'Approved'
                              ? 'bg-success'
                              : l.status === 'Rejected'
                              ? 'bg-danger'
                              : 'bg-warning text-dark'
                          }`}
                        >
                          {l.status}
                        </span>
                      </td>
                      <td className="small text-muted">{l.remarks || '-'}</td>
                      {canApprove && (
                        <td className="text-end">
                          {l.status === 'Pending' ? (
                            <>
                              <button
                                className="btn btn-sm btn-success me-1"
                                onClick={() => {
                                  setRemarks('');
                                  setReviewModal({ leave: l, status: 'Approved' });
                                }}
                              >
                                <i className="bi bi-check-lg"></i> Approve
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => {
                                  setRemarks('');
                                  setReviewModal({ leave: l, status: 'Rejected' });
                                }}
                              >
                                <i className="bi bi-x-lg"></i> Reject
                              </button>
                            </>
                          ) : (
                            <small className="text-muted">Reviewed</small>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Apply Leave Modal */}
      {showApply && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <form onSubmit={handleApply}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Apply for Leave</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowApply(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  {applyError && <div className="alert alert-danger py-2 small">{applyError}</div>}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Leave Type</label>
                    <select
                      className="form-select"
                      value={applyForm.leaveType}
                      onChange={(e) => setApplyForm({ ...applyForm, leaveType: e.target.value })}
                    >
                      <option value="Casual">Casual Leave</option>
                      <option value="Sick">Sick Leave</option>
                      <option value="Earned">Earned Leave</option>
                    </select>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Start Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={applyForm.startDate}
                        onChange={(e) => setApplyForm({ ...applyForm, startDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">End Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={applyForm.endDate}
                        onChange={(e) => setApplyForm({ ...applyForm, endDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Reason</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={applyForm.reason}
                      onChange={(e) => setApplyForm({ ...applyForm, reason: e.target.value })}
                      required
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowApply(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Submit Application
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <form onSubmit={handleReviewSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    {reviewModal.status} Leave Request
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setReviewModal(null)}
                  ></button>
                </div>
                <div className="modal-body">
                  <p className="small text-muted">
                    Employee: <strong>{reviewModal.leave.employee?.name}</strong> (
                    {reviewModal.leave.leaveType})
                  </p>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Remarks (Optional)</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Add approval or rejection remarks..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setReviewModal(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`btn ${
                      reviewModal.status === 'Approved' ? 'btn-success' : 'btn-danger'
                    }`}
                  >
                    Confirm {reviewModal.status}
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
