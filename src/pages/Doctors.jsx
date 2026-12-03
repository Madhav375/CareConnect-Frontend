import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseMedical, MapPin, Search } from 'lucide-react';

import { api } from '../api';

const SPECIALTIES = [
  'Cardiologist',
  'Dermatologist',
  'Dentist',
  'General Physician',
  'Neurologist',
  'Paediatrician',
  'Orthopaedic',
];

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [error, setError] = useState('');

  const loadDoctors = async () => {
    try {
      const data = await api(
        `/doctors?search=${encodeURIComponent(search)}&specialization=${encodeURIComponent(specialty)}`,
      );
      setDoctors(data.doctors);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  return (
    <section className="page-wrap">
      <div className="page-intro">
        <div className="eyebrow">OUR DOCTORS</div>
        <h1>Find care that <em>feels right.</em></h1>
        <p>Explore specialists and choose a time that works for you.</p>
      </div>

      <div className="search-panel">
        <div className="search-input">
          <Search size={19} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && loadDoctors()}
            placeholder="Doctor name, clinic or speciality"
          />
        </div>
        <select value={specialty} onChange={(event) => setSpecialty(event.target.value)}>
          <option value="">All specialities</option>
          {SPECIALTIES.map((item) => <option key={item}>{item}</option>)}
        </select>
        <button className="button" onClick={loadDoctors}>Search doctors</button>
      </div>

      {error && <p className="error-msg">{error}</p>}

      <div className="doctor-grid">
        {doctors.map((doctor) => (
          <article className="doctor-card" key={doctor._id}>
            <div className="doctor-card-top">
              <div className="doctor-avatar">
                {doctor.name.replace('Dr. ', '').split(' ').map((part) => part[0]).slice(0, 2).join('')}
              </div>
              <span className="available-tag">Available slots</span>
            </div>
            <h3>{doctor.name}</h3>
            <p className="doctor-specialty">
              {doctor.specialization || 'General Practitioner'}
            </p>
            <div className="doctor-meta">
              <span><BriefcaseMedical size={15} /> {doctor.experience || 0} years experience</span>
              <span><MapPin size={15} /> {doctor.clinic || 'CareConnect Clinic'}</span>
            </div>
            <div className="doctor-card-bottom">
              <div>
                <strong>₹{doctor.consultationFee || 0}</strong>
                <small>Consultation fee</small>
              </div>
              <Link className="button button-small" to={`/doctors/${doctor._id}`}>
                View profile <ArrowRight size={15} />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {!doctors.length && !error && (
        <div className="empty-state">
          <h3>No doctors found</h3>
          <p>Try a different name or speciality.</p>
        </div>
      )}
    </section>
  );
}
