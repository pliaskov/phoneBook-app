import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function Dashboard() {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPersons();
  }, []);

  const fetchPersons = async () => {
    try {
      const response = await axios.get('/api/persons');
      setPersons(response.data);
    } catch (error) {
      setError('Failed to fetch persons');
    } finally {
      setLoading(false);
    }
  };

  const deletePerson = async (id) => {
    if (window.confirm('Are you sure you want to delete this person?')) {
      try {
        await axios.delete(`/api/persons/${id}`);
        setPersons(persons.filter(p => p.id !== id));
      } catch (error) {
        setError('Failed to delete person');
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Phonebook Dashboard</h2>
        <Link to="/person/new" className="btn">
          ➕ Add New Person
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Map showing all persons */}
      {persons.some(p => p.latitude && p.longitude) && (
        <div className="form-container">
          <h3>📍 All Locations</h3>
          <div className="map-container">
            <MapContainer 
              center={[37.9838, 23.7275]} 
              zoom={10} 
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              {persons.filter(p => p.latitude && p.longitude).map(person => (
                <Marker key={person.id} position={[person.latitude, person.longitude]}>
                  <Popup>
                    <div>
                      <strong>{person.firstName} {person.surname}</strong><br/>
                      {person.address}<br/>
                      {person.mobilePhone}
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      )}

      {/* Persons List */}
      <div className="person-list">
        {persons.map(person => (
          <div key={person.id} className="person-card">
            <h3>{person.firstName} {person.surname}</h3>
            <p>📍 {person.address}</p>
            <p>📱 {person.mobilePhone}</p>
            {person.relatedPersons && person.relatedPersons.length > 0 && (
              <p>👨‍👩‍👧‍👦 {person.relatedPersons.length} related person(s)</p>
            )}
            
            <div className="person-actions">
              <Link to={`/person/${person.id}`} className="btn">
                View Details
              </Link>
              <Link to={`/person/edit/${person.id}`} className="btn btn-secondary">
                Edit
              </Link>
              <button 
                onClick={() => deletePerson(person.id)} 
                className="btn btn-danger"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {persons.length === 0 && !loading && (
        <div className="form-container" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No persons found</h3>
          <p>Start by adding your first contact!</p>
          <Link to="/person/new" className="btn">
            ➕ Add First Person
          </Link>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
