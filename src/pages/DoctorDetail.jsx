import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BriefcaseMedical,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
} from 'lucide-react';

import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function DoctorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [days, setDays] = useState([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api('/doctors').then((data) => data.doctors.find((item) => item._id === id)),
      api(`/doctors/${id}/availability`),
    ])
      .then(([doctorData, availabilityData]) => {
        setDoctor(doctorData);
        setDays(availabilityData.availability);
        if (availabilityData.availability[0]) {
          setDate(availabilityData.availability[0].date);
        }
      })
      .catch((requestError) => setError(requestError.message));
  }, [id]);

  const selectedDay = days.find((day) => day.date === date);

  const bookAppointment = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const data = await api('/appointments', {
        method: 'POST',
        body: JSON.stringify({ doctorId: id, date, time, reason }),
      });
      setMessage(data.message);
      setTime('');
      setReason('');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (!doctor) {
    return <div className="loading">{error || 'Loading doctor profile…'}</div>;
  }

  return (
    <section className="page-wrap detail-wrap">
      <button className="back-link" onClick={() => navigate('/doctors')}>
        <ArrowLeft size={16} /> Back to doctors
      </button>

      <div className="detail-grid">
        <div>
          <article className="profile-card">
            <div className="profile-head">
              <div className="doctor-avatar large">
                {doctor.name
                  .replace('Dr. ', '')
                  .split(' ')
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div>
                <span className="eyebrow">DOCTOR PROFILE</span>
                <h1>{doctor.name}</h1>
                <p className="doctor-specialty">{doctor.specialization}</p>
              </div>
            </div>
            <p className="profile-bio">
              {doctor.bio || 'Committed to providing thoughtful, patient-centred care.'}
            </p>
            <div className="profile-facts">
              <span><BriefcaseMedical /> {doctor.experience} years experience</span>
              <span><MapPin /> {doctor.clinic || 'CareConnect Clinic'}</span>
              <span><Clock3 /> ₹{doctor.consultationFee} consultation</span>
            </div>
          </article>

          <div className="detail-note">
            <CheckCircle2 />
            <div>
              <b>Before your visit</b>
              <p>Share a short reason for your visit so the doctor can prepare for your appointment.</p>
            </div>
          </div>
        </div>

        <aside className="booking-card">
          <div className="eyebrow">BOOK A VISIT</div>
          <h2>Choose a time</h2>
          <p className="muted">Select from the doctor's published availability.</p>

          <form onSubmit={bookAppointment} className="form">
            <label className="field">
              <span><CalendarDays size={15} /> Available date</span>
              <select
                required
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  setTime('');
                }}
              >
                {days.map((day) => (
                  <option key={day._id} value={day.date}>
                    {new Date(`${day.date}T00:00:00`).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </option>
                ))}
              </select>
            </label>

            <div className="field">
              <span>Available time slots</span>
              <div className="slot-grid">
                {(selectedDay?.slots || []).map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    className={`slot ${time === slot ? 'selected' : ''}`}
                    onClick={() => setTime(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              {!selectedDay?.slots?.length && (
                <small>No slots published for this date.</small>
              )}
            </div>

            <label className="field">
              <span>Reason for visit</span>
              <textarea
                required
                maxLength="500"
                rows="3"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Briefly describe what you need help with"
              />
            </label>

            {error && <p className="error-msg">{error}</p>}
            {message && <p className="success-msg">{message}</p>}

            <button className="button full" disabled={!time || !date || !days.length}>
              Request appointment <ArrowLeft className="arrow-forward" size={16} />
            </button>
            <small className="form-note">Your appointment will appear in your dashboard.</small>
          </form>
        </aside>
      </div>
    </section>
  );
}
