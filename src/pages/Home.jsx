import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseMedical,
  CalendarCheck,
  Clock3,
  HeartPulse,
  Search,
  ShieldCheck,
} from 'lucide-react';

import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);

  const canBrowseDoctors = !user || user.role === 'patient';

  useEffect(() => {
    if (!canBrowseDoctors) {
      return;
    }

    const loadFeaturedDoctors = async () => {
      try {
        const data = await api('/doctors');
        setDoctors((data.doctors || []).slice(0, 3));
      } catch {
        setDoctors([]);
      }
    };

    loadFeaturedDoctors();
  }, [canBrowseDoctors]);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="pulse-dot" />
            HEALTHCARE, MADE MORE HUMAN
          </div>

          <h1>
            Good health starts with <em>the right care.</em>
          </h1>

          <p>
            Find trusted doctors, choose a time that works for you, and keep
            your appointments organised — all in one calm, simple place.
          </p>

          <div className="hero-actions">
            {canBrowseDoctors && (
              <Link className="button" to="/doctors">
                Find a doctor <ArrowRight size={17} />
              </Link>
            )}

            {!user && (
              <Link className="text-link" to="/register">
                Create an account
              </Link>
            )}

            {user && (
              <Link className="button" to="/dashboard">
                Open dashboard <ArrowRight size={17} />
              </Link>
            )}
          </div>

          <div className="hero-proof">
            <div className="proof-icon">
              <HeartPulse size={22} />
            </div>
            <div>
              <strong>Care that fits your day</strong>
              <small>Appointments without the back-and-forth</small>
            </div>
          </div>
        </div>

        <div className="hero-art hero-art-team">
          <img
            src="/group-doctors-hero.png"
            alt="A team of doctors ready to provide care"
          />
          <div className="floating-card card-appointment">
            <span className="float-icon">
              <CalendarCheck size={19} />
            </span>
            <div>
              <b>Appointment booking</b>
              <small>Simple and organised</small>
            </div>
            <span className="checkmark">✓</span>
          </div>
          <div className="floating-card card-trust">
            <ShieldCheck size={20} />
            <div>
              <b>Care you can trust</b>
              <small>Find the right specialist</small>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-strip">
        <div>
          <b>01</b>
          <span>Find your specialist</span>
        </div>
        <div>
          <b>02</b>
          <span>Pick a convenient slot</span>
        </div>
        <div>
          <b>03</b>
          <span>Manage your visits</span>
        </div>
      </section>

      {canBrowseDoctors && doctors.length > 0 && (
        <section className="featured-doctors section">
          <div className="section-heading">
            <div>
              <div className="eyebrow">OUR DOCTORS</div>
              <h2>Meet our trusted specialists.</h2>
            </div>
            <Link className="text-link" to="/doctors">
              Browse all doctors <ArrowRight size={16} />
            </Link>
          </div>

          <div className="featured-doctor-grid">
            {doctors.map((doctor) => (
              <article className="featured-doctor-card" key={doctor._id}>
                <div className="featured-doctor-icon">
                  <BriefcaseMedical size={22} />
                </div>
                <div className="featured-doctor-info">
                  <h3>{doctor.name}</h3>
                  <p>{doctor.specialization || 'General Practitioner'}</p>
                  <small>
                    {doctor.experience || 0} years experience
                    <span aria-hidden="true"> · </span>
                    ₹{doctor.consultationFee || 0} consultation
                  </small>
                </div>
                <Link
                  className="featured-doctor-link"
                  to={`/doctors/${doctor._id}`}
                  aria-label={`View ${doctor.name}'s profile`}
                >
                  <ArrowRight size={18} />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">HOW IT WORKS</div>
            <h2>
              Healthcare that feels <em>straightforward.</em>
            </h2>
          </div>
          <p>
            From your first search to your follow-up, the important details
            stay together.
          </p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <span className="feature-icon mint">
              <Search />
            </span>
            <h3>Find the right doctor</h3>
            <p>
              Browse doctors by speciality, experience and consultation fee.
            </p>
          </article>

          <article className="feature-card">
            <span className="feature-icon peach">
              <CalendarCheck />
            </span>
            <h3>Book on your schedule</h3>
            <p>
              See available dates and time slots before requesting an
              appointment.
            </p>
          </article>

          <article className="feature-card">
            <span className="feature-icon lilac">
              <Clock3 />
            </span>
            <h3>Stay in the loop</h3>
            <p>
              Check appointment status and keep your visit history organised.
            </p>
          </article>
        </div>
      </section>

      <section className="cta-band">
        <div>
          <div className="eyebrow">YOUR NEXT STEP</div>
          <h2>Make time for your health.</h2>
          <p>Explore available doctors and book your first appointment.</p>
        </div>

        {canBrowseDoctors && (
          <Link className="button button-light" to="/doctors">
            Explore doctors <ArrowRight size={17} />
          </Link>
        )}

        {user && user.role !== 'patient' && (
          <Link className="button button-light" to="/dashboard">
            Open dashboard <ArrowRight size={17} />
          </Link>
        )}
      </section>
    </>
  );
}
