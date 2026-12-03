import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  Edit3,
  Save,
  Star,
  Stethoscope,
  XCircle,
} from 'lucide-react';

import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [profile, setProfile] = useState({
    name: user.name,
    phone: user.phone || '',
    specialization: user.specialization || '',
    experience: user.experience || 0,
    consultationFee: user.consultationFee || 0,
    clinic: user.clinic || '',
    bio: user.bio || '',
  });
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState(
    '09:00 AM, 10:30 AM, 12:00 PM, 02:00 PM, 03:30 PM',
  );

  const loadAppointments = async () => {
    try {
      const data = await api('/appointments/mine');
      setAppointments(data.appointments);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const loadPendingDoctors = async () => {
    try {
      const data = await api('/admin/pending-doctors');
      setPendingDoctors(data.doctors);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => {
    if (user.role === 'admin') {
      loadPendingDoctors();
    } else {
      loadAppointments();
    }
  }, []);

  const updateAppointment = async (id, status) => {
    try {
      const data = await api(`/appointments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setNotice(data.message);
      loadAppointments();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const publishAvailability = async (event) => {
    event.preventDefault();

    try {
      await api('/doctors/availability', {
        method: 'PUT',
        body: JSON.stringify({
          date,
          slots: slots.split(',').map((slot) => slot.trim()).filter(Boolean),
        }),
      });
      setNotice('Availability saved.');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();

    try {
      await api('/doctors/profile', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
      setNotice('Profile updated.');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const approveDoctor = async (doctorId) => {
    try {
      const data = await api(`/admin/doctors/${doctorId}/approve`, {
        method: 'PATCH',
      });
      setNotice(data.message);
      loadPendingDoctors();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (user.role === 'admin') {
    return (
      <section className="page-wrap dashboard-wrap">
        <div className="dashboard-heading">
          <div>
            <div className="eyebrow">ADD DOCTORS</div>
            <h1>Add doctors to <em>CareConnect.</em></h1>
            <p>Review new doctor registrations and add approved profiles to the patient directory.</p>
          </div>
          <span className="role-pill">Administrator</span>
        </div>

        {error && <p className="error-msg">{error}</p>}
        {notice && <p className="success-msg">{notice}</p>}

        <section className="dashboard-card">
          <div className="card-heading">
            <div>
              <h2>Doctor registrations to add</h2>
              <p>Only approved doctors appear in the patient directory.</p>
            </div>
            <Stethoscope size={20} />
          </div>

          {pendingDoctors.length > 0 ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Specialization</th>
                    <th>Experience</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingDoctors.map((doctor) => (
                    <tr key={doctor._id}>
                      <td>{doctor.name}</td>
                      <td>{doctor.email}</td>
                      <td>{doctor.specialization || 'Not provided'}</td>
                      <td>{doctor.experience || 0} years</td>
                      <td>
                        <button
                          className="table-action"
                          onClick={() => approveDoctor(doctor._id)}
                        >
                          <CheckCircle2 size={15} /> Add doctor
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon"><Stethoscope /></span>
              <h3>No pending registrations</h3>
              <p>New doctor registrations will appear here for approval.</p>
            </div>
          )}
        </section>
      </section>
    );
  }

  return (
    <section className="page-wrap dashboard-wrap">
      <div className="dashboard-heading">
        <div>
          <div className="eyebrow">YOUR CARE SPACE</div>
          <h1>Hello, <em>{user.name.split(' ')[0]}.</em></h1>
          <p>Here's what's happening with your appointments.</p>
        </div>
        <span className="role-pill">{user.role} account</span>
      </div>

      {error && <p className="error-msg">{error}</p>}
      {notice && <p className="success-msg">{notice}</p>}

      {user.role === 'doctor' && (
        <>
          {user.doctorApprovalStatus === 'pending' && (
            <div className="approval-notice">
              <strong>Profile submitted for review</strong>
              <p>
                Your doctor profile is waiting for approval. Patients will be
                able to find and book you once it is approved.
              </p>
            </div>
          )}

          <div className="dashboard-columns">
            <section className="dashboard-card">
              <div className="card-heading">
                <div>
                  <h2>Professional profile</h2>
                  <p>Keep your information up to date.</p>
                </div>
                <Edit3 size={18} />
              </div>

              <form className="form" onSubmit={saveProfile}>
                <div className="two-fields">
                  <Field label="Display name">
                    <input
                      required
                      value={profile.name}
                      onChange={(event) =>
                        setProfile({ ...profile, name: event.target.value })
                      }
                    />
                  </Field>
                  <Field label="Speciality">
                    <input
                      required
                      value={profile.specialization}
                      onChange={(event) =>
                        setProfile({ ...profile, specialization: event.target.value })
                      }
                    />
                  </Field>
                  <Field label="Experience (years)">
                    <input
                      type="number"
                      min="0"
                      value={profile.experience}
                      onChange={(event) =>
                        setProfile({ ...profile, experience: Number(event.target.value) })
                      }
                    />
                  </Field>
                  <Field label="Consultation fee (₹)">
                    <input
                      type="number"
                      min="0"
                      value={profile.consultationFee}
                      onChange={(event) =>
                        setProfile({ ...profile, consultationFee: Number(event.target.value) })
                      }
                    />
                  </Field>
                </div>
                <Field label="Clinic">
                  <input
                    value={profile.clinic}
                    onChange={(event) =>
                      setProfile({ ...profile, clinic: event.target.value })
                    }
                  />
                </Field>
                <Field label="About">
                  <textarea
                    rows="3"
                    value={profile.bio}
                    onChange={(event) =>
                      setProfile({ ...profile, bio: event.target.value })
                    }
                  />
                </Field>
                <button className="button"><Save size={16} /> Save profile</button>
              </form>
            </section>

            <section className="dashboard-card">
              <div className="card-heading">
                <div>
                  <h2>Publish availability</h2>
                  <p>Choose a date and add available time slots.</p>
                </div>
                <CalendarDays size={18} />
              </div>

              <form className="form" onSubmit={publishAvailability}>
                <Field label="Date">
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().slice(0, 10)}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                  />
                </Field>
                <Field label="Time slots">
                  <textarea
                    rows="4"
                    value={slots}
                    onChange={(event) => setSlots(event.target.value)}
                    placeholder="09:00 AM, 10:30 AM"
                  />
                </Field>
                <small className="form-note">
                  Separate each time with a comma, for example 09:00 AM, 02:30 PM.
                </small>
                <button className="button"><Save size={16} /> Save availability</button>
              </form>
            </section>
          </div>
        </>
      )}

      <section className="dashboard-card appointments-card">
        <div className="card-heading">
          <div>
            <h2>{user.role === 'patient' ? 'Your appointments' : 'Appointment requests'}</h2>
            <p>
              {user.role === 'patient'
                ? 'A clear view of your upcoming and previous visits.'
                : 'Review patient requests and update their status.'}
            </p>
          </div>
          {user.role === 'patient' && (
            <Link to="/doctors" className="text-link">Find a doctor</Link>
          )}
        </div>

        {appointments.length > 0 ? (
          <div className="appointment-list">
            {appointments.map((appointment) => (
              <article className="appointment-row" key={appointment._id}>
                <div className="appointment-date">
                  <b>
                    {new Date(`${appointment.date}T00:00:00`).toLocaleDateString('en-IN', {
                      day: '2-digit',
                    })}
                  </b>
                  <small>
                    {new Date(`${appointment.date}T00:00:00`).toLocaleDateString('en-IN', {
                      month: 'short',
                    })}
                  </small>
                </div>
                <div className="appointment-info">
                  <h3>
                    {user.role === 'patient'
                      ? appointment.doctor?.name
                      : appointment.patient?.name}
                  </h3>
                  <p>
                    {user.role === 'patient'
                      ? appointment.doctor?.specialization
                      : 'Patient appointment'}{' '}
                    · {appointment.time}
                  </p>
                  <small>{appointment.reason}</small>
                </div>
                <span className={`status ${appointment.status}`}>
                  {appointment.status}
                </span>
                <div className="appointment-actions">
                  {user.role === 'doctor' && appointment.status === 'pending' && (
                    <button
                      className="table-action"
                      onClick={() => updateAppointment(appointment._id, 'confirmed')}
                    >
                      <CheckCircle2 size={15} /> Confirm
                    </button>
                  )}
                  {user.role === 'doctor' && appointment.status === 'confirmed' && (
                    <button
                      className="table-action"
                      onClick={() => updateAppointment(appointment._id, 'completed')}
                    >
                      Mark completed
                    </button>
                  )}
                  {user.role === 'patient' && ['pending', 'confirmed'].includes(appointment.status) && (
                    <button
                      className="table-action danger"
                      onClick={() => updateAppointment(appointment._id, 'cancelled')}
                    >
                      <XCircle size={15} /> Cancel
                    </button>
                  )}
                  {user.role === 'patient' && appointment.status === 'completed' && (
                    <ReviewButton id={appointment._id} />
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><CalendarDays /></span>
            <h3>No appointments yet</h3>
            <p>When you book or receive an appointment, it will show up here.</p>
            {user.role === 'patient' && (
              <Link to="/doctors" className="button button-small">Browse doctors</Link>
            )}
          </div>
        )}
      </section>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function ReviewButton({ id }) {
  const [rating, setRating] = useState(5);
  const [done, setDone] = useState(false);

  const submitReview = async () => {
    try {
      await api(`/appointments/${id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating }),
      });
      setDone(true);
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <div className="review-inline">
      <select value={rating} onChange={(event) => setRating(Number(event.target.value))}>
        <option value="5">5 stars</option>
        <option value="4">4 stars</option>
        <option value="3">3 stars</option>
        <option value="2">2 stars</option>
        <option value="1">1 star</option>
      </select>
      <button className="table-action" onClick={submitReview} disabled={done}>
        {done ? 'Reviewed' : <><Star size={14} /> Review</>}
      </button>
    </div>
  );
}
