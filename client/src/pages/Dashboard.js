import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [todayAtt, setTodayAtt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attBusy, setAttBusy] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const requests = [
        api.get('/announcements'),
        api.get('/leaves'),
        api.get('/trainings'),
      ];
      if (user.role === 'hr' || user.role === 'manager') {
        requests.push(api.get('/employees/stats'));
      }
      if (user.role === 'employee') {
        requests.push(api.get('/attendance/today'));
      }

      const results = await Promise.all(requests);
      setAnnouncements(results[0].data.slice(0, 3));
      setLeaves(results[1].data);
      setTrainings(results[2].data);

      if (user.role === 'hr' || user.role === 'manager') {
        setStats(results[3].data);
      } else if (user.role === 'employee') {
        setTodayAtt(results[3].data);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, [user.role]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCheckIn = async () => {
    setAttBusy(true);
    try {
      const { data } = await api.post('/attendance/check-in');
      setTodayAtt(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    } finally {
      setAttBusy(false);
    }
  };

  const handleCheckOut = async () => {
    setAttBusy(true);
    try {
      const { data } = await api.post('/attendance/check-out');
      setTodayAtt(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed');
    } finally {
      setAttBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  const pendingLeaves = leaves.filter((l) => l.status === 'Pending');

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Dashboard</h4>
          <p className="text-muted small mb-0">
            {user.role === 'hr' && 'Organization overview, approvals & workforce metrics'}
            {user.role === 'manager' && 'Team leave approvals, training programs & updates'}
            {user.role === 'employee' && 'Your daily attendance, leave status & assigned trainings'}
          </p>
        </div>
      </div>

      {/* HR Quick Stats */}
      {user.role === 'hr' && stats && (
        <div className="row g-3 mb-4">
          <div className="col-sm-6 col-xl-3">
            <div className="card stat-card h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="bg-primary-subtle text-primary rounded-3 p-3">
                  <i className="bi bi-people-fill fs-4"></i>
                </div>
                <div>
                  <div className="text-muted small">Total Employees</div>
                  <div className="fs-3 fw-bold">{stats.totalEmployees}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="card stat-card h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="bg-warning-subtle text-warning-emphasis rounded-3 p-3">
                  <i className="bi bi-hourglass-split fs-4"></i>
                </div>
                <div>
                  <div className="text-muted small">Pending Leaves</div>
                  <div className="fs-3 fw-bold">{stats.pendingLeaves}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="card stat-card h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="bg-success-subtle text-success rounded-3 p-3">
                  <i className="bi bi-person-check-fill fs-4"></i>
                </div>
                <div>
                  <div className="text-muted small">Present Today</div>
                  <div className="fs-3 fw-bold">{stats.presentToday}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="card stat-card h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="bg-info-subtle text-info-emphasis rounded-3 p-3">
                  <i className="bi bi-mortarboard-fill fs-4"></i>
                </div>
                <div>
                  <div className="text-muted small">Active Trainings</div>
                  <div className="fs-3 fw-bold">{stats.activeTrainings}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manager Quick Stats */}
      {user.role === 'manager' && stats && (
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card stat-card h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="bg-warning-subtle text-warning-emphasis rounded-3 p-3">
                  <i className="bi bi-calendar2-check fs-4"></i>
                </div>
                <div>
                  <div className="text-muted small">Pending Leave Approvals</div>
                  <div className="fs-3 fw-bold">{pendingLeaves.length}</div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card stat-card h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="bg-primary-subtle text-primary rounded-3 p-3">
                  <i className="bi bi-mortarboard fs-4"></i>
                </div>
                <div>
                  <div className="text-muted small">Active Training Programs</div>
                  <div className="fs-3 fw-bold">{stats.activeTrainings}</div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card stat-card h-100">
              <div className="card-body d-flex align-items-center gap-3">
                <div className="bg-success-subtle text-success rounded-3 p-3">
                  <i className="bi bi-people fs-4"></i>
                </div>
                <div>
                  <div className="text-muted small">Workforce Headcount</div>
                  <div className="fs-3 fw-bold">{stats.totalEmployees}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Employee Quick Actions & Attendance */}
      {user.role === 'employee' && (
        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <div className="card card-modern h-100">
              <div className="card-body d-flex flex-column justify-content-between">
                <div>
                  <h6 className="fw-bold mb-1">
                    <i className="bi bi-clock me-2 text-primary"></i>Today&apos;s Attendance
                  </h6>
                  <p className="text-muted small mb-3">
                    {new Date().toLocaleDateString(undefined, {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>

                {!todayAtt ? (
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="badge bg-secondary-subtle text-secondary px-3 py-2">
                      Not Checked In
                    </span>
                    <button
                      onClick={handleCheckIn}
                      disabled={attBusy}
                      className="btn btn-success"
                    >
                      <i className="bi bi-box-arrow-in-right me-1"></i>
                      Check In Now
                    </button>
                  </div>
                ) : !todayAtt.checkOut ? (
                  <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                    <div>
                      <span className="badge bg-success-subtle text-success px-3 py-2 me-2">
                        Checked In
                      </span>
                      <small className="text-muted">
                        at {new Date(todayAtt.checkIn).toLocaleTimeString()}
                      </small>
                    </div>
                    <button
                      onClick={handleCheckOut}
                      disabled={attBusy}
                      className="btn btn-danger"
                    >
                      <i className="bi bi-box-arrow-left me-1"></i>
                      Check Out
                    </button>
                  </div>
                ) : (
                  <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                    <span className="badge bg-primary-subtle text-primary px-3 py-2">
                      Completed ({todayAtt.totalHours} hrs)
                    </span>
                    <small className="text-muted">
                      {new Date(todayAtt.checkIn).toLocaleTimeString()} -{' '}
                      {new Date(todayAtt.checkOut).toLocaleTimeString()}
                    </small>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="card stat-card h-100">
              <div className="card-body">
                <div className="text-muted small mb-1">My Leave Requests</div>
                <div className="fs-3 fw-bold">{leaves.length}</div>
                <Link to="/leaves" className="small text-decoration-none">
                  Manage leaves <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="card stat-card h-100">
              <div className="card-body">
                <div className="text-muted small mb-1">Assigned Trainings</div>
                <div className="fs-3 fw-bold">{trainings.length}</div>
                <Link to="/trainings" className="small text-decoration-none">
                  View programs <i className="bi bi-arrow-right"></i>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Two Columns: Recent Leaves / Trainings + Announcements */}
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card card-modern h-100">
            <div className="card-header bg-white border-0 pt-3 d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">
                {user.role === 'employee' ? 'Recent Leave Requests' : 'Pending Leave Requests'}
              </h6>
              <Link to="/leaves" className="btn btn-sm btn-outline-primary">
                View All
              </Link>
            </div>
            <div className="card-body">
              {(user.role === 'employee' ? leaves : pendingLeaves).length === 0 ? (
                <p className="text-muted small mb-0">No leave requests to display.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        {user.role !== 'employee' && <th>Employee</th>}
                        <th>Type</th>
                        <th>Dates</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(user.role === 'employee' ? leaves : pendingLeaves)
                        .slice(0, 5)
                        .map((l) => (
                          <tr key={l._id}>
                            {user.role !== 'employee' && (
                              <td className="fw-semibold">{l.employee?.name}</td>
                            )}
                            <td>{l.leaveType}</td>
                            <td className="small text-muted">
                              {new Date(l.startDate).toLocaleDateString()} -{' '}
                              {new Date(l.endDate).toLocaleDateString()}
                            </td>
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
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card card-modern h-100">
            <div className="card-header bg-white border-0 pt-3 d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">Company Announcements</h6>
              <Link to="/announcements" className="btn btn-sm btn-outline-primary">
                View All
              </Link>
            </div>
            <div className="card-body">
              {announcements.length === 0 ? (
                <p className="text-muted small mb-0">No announcements yet.</p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {announcements.map((a) => (
                    <div key={a._id} className="border-bottom pb-2">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-semibold small">{a.title}</span>
                        <span className="badge bg-primary-subtle text-primary">{a.category}</span>
                      </div>
                      <p className="text-muted small mb-1 text-truncate">{a.content}</p>
                      <small className="text-secondary" style={{ fontSize: '0.75rem' }}>
                        {new Date(a.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
