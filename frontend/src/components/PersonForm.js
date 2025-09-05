import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import axios from 'axios';

function LocationMarker({ position, onLocationChange }) {
  const map = useMapEvents({
    click(e) {
      onLocationChange([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}

function PersonForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [person, setPerson] = useState({
    firstName: '',
    surname: '',
    address: '',
    mobilePhone: '',
    latitude: null,
    longitude: null
  });
  const [mapPosition, setMapPosition] = useState([37.9838, 23.7275]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isEditing) {
      fetchPerson();
    }
  }, [id, isEditing]);

  const fetchPerson = async () => {
    try {
      const response = await axios.get(`/api/persons/${id}`);
      setPerson(response.data);
      if (response.data.latitude && response.data.longitude) {
        setMapPosition([response.data.latitude, response.data.longitude]);
      }
    } catch (error) {
      setError('Failed to fetch person data');
    }
  };

  const handleInputChange = (e) => {
    setPerson({
      ...person,
      [e.target.name]: e.target.value
    });
  };

  const handleLocationChange = (newPosition) => {
    setPerson({
      ...person,
      latitude: newPosition[0],
      longitude: newPosition[1]
    });
    setMapPosition(newPosition);
  };

  const geocodeAddress = async () => {
    if (!person.address) return;
    
    try {
      // Using Nominatim (OpenStreetMap) geocoding service
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(person.address)}`
      );
      
      if (response.data && response.data.length > 0) {
        const lat = parseFloat(response.data[0].lat);
        const lon = parseFloat(response.data[0].lon);
        handleLocationChange([lat, lon]);
        setSuccess('Address geocoded successfully!');
      } else {
        setError('Address not found. Please select location on map.');
      }
    } catch (error) {
      setError('Geocoding failed. Please select location manually on map.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      let response;
      if (isEditing) {
        response = await axios.put(`/api/persons/${id}`, person);
      } else {
        response = await axios.post('/api/persons', person);
      }

      // Upload file if selected
      if (selectedFile && response.data.id) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        await axios.post(`/api/persons/${response.data.id}/upload-identification`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setSuccess(isEditing ? 'Person updated successfully!' : 'Person created successfully!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2>{isEditing ? 'Edit Person' : 'Add New Person'}</h2>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>First Name:</label>
          <input
            type="text"
            name="firstName"
            value={person.firstName}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Surname:</label>
          <input
            type="text"
            name="surname"
            value={person.surname}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Address:</label>
          <input
            type="text"
            name="address"
            value={person.address}
            onChange={handleInputChange}
            required
          />
          <button 
            type="button" 
            onClick={geocodeAddress}
            className="btn btn-secondary"
            style={{ marginTop: '0.5rem' }}
          >
            📍 Find on Map
          </button>
        </div>

        <div className="form-group">
          <label>Mobile Phone:</label>
          <input
            type="tel"
            name="mobilePhone"
            value={person.mobilePhone}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Identification PDF:</label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />
        </div>

        <div className="form-group">
          <label>Home Location (Click on map to set):</label>
          <div className="map-container">
            <MapContainer 
              center={mapPosition} 
              zoom={13} 
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap contributors'
              />
              <LocationMarker 
                position={person.latitude && person.longitude ? [person.latitude, person.longitude] : null}
                onLocationChange={handleLocationChange}
              />
            </MapContainer>
          </div>
          {person.latitude && person.longitude && (
            <p style={{ marginTop: '0.5rem', color: '#666' }}>
              Coordinates: {person.latitude.toFixed(6)}, {person.longitude.toFixed(6)}
            </p>
          )}
        </div>

        <div style={{ marginTop: '2rem' }}>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Saving...' : (isEditing ? 'Update Person' : 'Add Person')}
          </button>
          <button 
            type="button" 
            onClick={() => navigate('/dashboard')} 
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default PersonForm;
