import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, HeartPulse } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

export function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      await login(form);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      sub="Log in to manage your care and appointments."
    >
      <form onSubmit={submit} className="form">
        <Field label="Email address">
          <input
            type="email"
            required
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Password">
          <input
            type="password"
            required
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder="Enter your password"
          />
        </Field>
        {error && <p className="error-msg">{error}</p>}
        <button className="button full" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'} <ArrowRight size={17} />
        </button>
      </form>
      <p className="auth-switch">
        New to CareConnect? <Link to="/register">Create an account</Link>
      </p>
    </AuthShell>
  );
}

export function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'patient',
    phone: '',
    specialization: '',
    experience: '',
    consultationFee: '',
    clinic: '',
    bio: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      await register(form);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      sub="A few details and you are ready to get started."
    >
      <form onSubmit={submit} className="form">
        <Field label="I am joining as">
          <select
            value={form.role}
            onChange={(event) => setForm({ ...form, role: event.target.value })}
          >
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
        </Field>

        <Field label="Full name">
          <input
            required
            maxLength="80"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Your full name"
          />
        </Field>
        <Field label="Email address">
          <input
            type="email"
            required
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Phone number (optional)">
          <input
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
            placeholder="Your contact number"
          />
        </Field>

        {form.role === 'doctor' && (
          <div className="doctor-registration-fields">
            <div className="approval-notice">
              <strong>Doctor registration</strong>
              <p>
                Your profile will be reviewed before it appears in the patient
                doctor directory.
              </p>
            </div>
            <Field label="Specialization">
              <input
                required
                value={form.specialization}
                onChange={(event) =>
                  setForm({ ...form, specialization: event.target.value })
                }
                placeholder="e.g. Cardiologist"
              />
            </Field>
            <div className="two-fields">
              <Field label="Experience (years)">
                <input
                  type="number"
                  min="0"
                  required
                  value={form.experience}
                  onChange={(event) =>
                    setForm({ ...form, experience: event.target.value })
                  }
                  placeholder="e.g. 5"
                />
              </Field>
              <Field label="Consultation fee (₹)">
                <input
                  type="number"
                  min="0"
                  required
                  value={form.consultationFee}
                  onChange={(event) =>
                    setForm({ ...form, consultationFee: event.target.value })
                  }
                  placeholder="e.g. 500"
                />
              </Field>
            </div>
            <Field label="Clinic / hospital">
              <input
                value={form.clinic}
                onChange={(event) => setForm({ ...form, clinic: event.target.value })}
                placeholder="Clinic or hospital name"
              />
            </Field>
            <Field label="Professional introduction (optional)">
              <textarea
                rows="3"
                value={form.bio}
                onChange={(event) => setForm({ ...form, bio: event.target.value })}
                placeholder="Briefly describe your practice"
              />
            </Field>
          </div>
        )}

        <Field label="Password">
          <input
            type="password"
            minLength="8"
            required
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder="At least 8 characters"
          />
        </Field>
        {error && <p className="error-msg">{error}</p>}
        <button className="button full" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'} <ArrowRight size={17} />
        </button>
      </form>
      <p className="auth-switch">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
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

function AuthShell({ title, sub, children }) {
  return (
    <section className="auth-wrap">
      <div className="auth-aside">
        <div className="eyebrow">CARE THAT CONNECTS</div>
        <h2>Small steps today. <em>Healthier days ahead.</em></h2>
        <p>Keep your care journey clear, organised and on your terms.</p>
        <div className="auth-aside-mark"><HeartPulse size={28} /></div>
      </div>
      <div className="auth-panel">
        <h1>{title}</h1>
        <p className="muted">{sub}</p>
        {children}
      </div>
    </section>
  );
}
