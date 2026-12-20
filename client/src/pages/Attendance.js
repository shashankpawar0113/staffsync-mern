import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Attendance() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const requests = [
        api.get('/attendance', { params: dateFilter ? { date: dateFilter } : {} }),
      ];
      if (user.role === 'employee') {
        requests.push(api.get('/attendance/today'));
      }
      const [logsRes, todayRes] = await Promise.all(requests);
      setLogs(logsRes.data);
      if (todayRes) setTodayRecord(todayRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [dateFilter, user.role]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const handleCheckIn = async () => {
    setBusy(true);
    try {
      await api.post('/attendance/check-in');
      fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    } finally {
      setBusy(false);
    }
  };

  const handleCheckOut = async () => {
    setBusy(true);
    try {
      await api.post('/attendance/check-out');
      fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Attendance Tracking</h4>
          <p className="text-muted small mb-0">
            {user.role === 'hr'
              ? 'View daily attendance logs across all employees'
              : 'Mark your daily check-in/check-out and view attendance history'}
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <input
            type="date"
            className="form-control form-control-sm"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
          {dateFilter && (
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setDateFilter('')}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Employee Check-In / Check-Out Banner */}
      {user.role === 'employee' && (
        <div className="card card-modern mb-4 border-start border-4 border-primary">
          <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h6 className="fw-bold mb-1">Today&apos;s Status ({new Date().toLocaleDateString()})</h6>
              {!todayRecord ? (
                <span className="text-muted small">You have not checked in yet today.</span>
              ) : !todayRecord.checkOut ? (
                <span className="text-success small fw-semibold">
                  Checked in at {new Date(todayRecord.checkIn).toLocaleTimeString()}
                </span>
              ) : (
                <span className="text-primary small fw-semibold">
                  Checked in at {new Date(todayRecord.checkIn).toLocaleTimeString()} &bull; Checked
                  out at {new Date(todayRecord.checkOut).toLocaleTimeString()} (
                  {todayRecord.totalHours} hrs)
                </span>
              )}
            </div>
            <div>
              {!todayRecord ? (
                <button className="btn btn-success" onClick={handleCheckIn} disabled={busy}>
                  <i className="bi bi-box-arrow-in-right me-2"></i>Check In
                </button>
              ) : !todayRecord.checkOut ? (
                <button className="btn btn-danger" onClick={handleCheckOut} disabled={busy}>
                  <i className="bi bi-box-arrow-left me-2"></i>Check Out
                </button>
              ) : (
                <span className="badge bg-success-subtle text-success px-3 py-2">
                  <i className="bi bi-check-circle me-1"></i>Shift Completed
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Attendance Logs Table */}
      <div className="card card-modern">
        <div className="card-body">
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary"></div>
            </div>
          ) : logs.length === 0 ? (
            <p className="text-muted text-center py-4 mb-0">No attendance records found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    {user.role === 'hr' && <th>Employee</th>}
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Total Hours</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td className="fw-semibold">{log.date}</td>
                      {user.role === 'hr' && (
                        <td>
                          <div>{log.employee?.name}</div>
                          <small className="text-muted">{log.employee?.department}</small>
                        </td>
                      )}
                      <td className="small">{new Date(log.checkIn).toLocaleTimeString()}</td>
                      <td className="small">
                        {log.checkOut ? new Date(log.checkOut).toLocaleTimeString() : '-'}
                      </td>
                      <td className="small">{log.totalHours ? `${log.totalHours} hrs` : '-'}</td>
                      <td>
                        <span
                          className={`badge ${
                            log.status === 'Present'
                              ? 'bg-success'
                              : log.status === 'Half-Day'
                              ? 'bg-warning text-dark'
                              : 'bg-danger'
                          }`}
                        >
                          {log.status}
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
  );
}
