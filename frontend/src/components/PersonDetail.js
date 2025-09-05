import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import axios from 'axios';

function PersonDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [person, setPerson] = useState(null);
  const [relatedPersons, setRelatedPersons] = useState([]);
  const [newRelated, setNewRelated] = useState({
    name: '',
    relationType: ''
  });
  const [selectedRelationFile, setSelectedRelationFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const relationTypes = ['child', 'parent', 'grandparent', 'sibling', 'spouse', 'other'];

  useEffect(() => {
    fetchPersonDetails();
    fetchRelatedPersons();
  }, [id]);

  const fetchPersonDetails = async () => {
    try {
      const response = await axios.get(`/api/persons/${id}`);
      setPerson(response.data);
    } catch (error) {
      setError('Failed to fetch person details');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedPersons = async () => {
    try {
      const response = await axios.get(`/api/persons/${id}/related`);
      setRelatedPersons(response.data);
    } catch (error) {
      console.error('Failed to fetch related persons');
    }
  };

  const handleAddRelated = async (e) => {
    e.preventDefault();
    if (!newRelated.name || !newRelated.relationType) return;

    try {
      const response = await axios.post(`/api/persons/${id}/related`, newRelated);
      
      // Upload relation document if selected
      if (selectedRelationFile && response.data.id) {
        const formData = new FormData();
        formData.append('file', selectedRelationFile);
        await axios.post(`/api/persons/${id}/related/${response.data.id}/upload-relation`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setRelatedPersons([...relatedPersons, response.data]);
      setNewRelated({ name: '', relationType: '' });
      setSelectedRelationFile(null);
      setSuccess('Related person added successfully!');
    } catch (error) {
      setError('Failed to add related person');
    }
  };

  const handleDeleteRelated = async (relatedId) => {
    if (window.confirm('Are you sure you want to delete this related person?')) {
      try {
        await axios.delete(`/api/persons/${id}/related/${relatedId}`);
        setRelatedPersons(relatedPersons.filter(rp => rp.id !== relatedId));
        setSuccess('Related person deleted successfully!');
      } catch (error) {
        setError('Failed to delete related person');
      }
    }
  };

  const deletePerson = async () => {
    if (window.confirm('Are you sure you want to delete this person? This will also delete all related persons.')) {
      try {
        await axios.delete(`/api/persons/${id}`);
        navigate('/dashboard');
      } catch (error) {
        setError('Failed to delete person');
      }
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!person) return <div>Person not found</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>👤 {person.firstName} {person.surname}</h2>
        <div>
          <Link to={`/person/edit/${person.id}`} className="btn btn-secondary">
            ✏️ Edit
          </Link>
          <button onClick={deletePerson} className="btn btn-danger">
            🗑️ Delete
          </button>
          <Link to="/dashboard" className="btn">
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Person Details */}
      <div className="form-container">
        <h3>📋 Personal Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          <div>
            <p><strong>First Name:</strong> {person.firstName}</p>
            <p><strong>Surname:</strong> {person.surname}</p>
            <p><strong>Address:</strong> {person.address}</p>
            <p><strong>Mobile Phone:</strong> {person.mobilePhone}</p>
            {person.identificationPdfPath && (
              <p><strong>ID Document:</strong> 
                <a href={`/uploads/${person.identificationPdfPath}`} target="_blank" rel="noopener noreferrer" style={{ marginLeft: '0.5rem', color: '#007bff' }}>
                  📄 View PDF
                </a>
              </p>
            )}
            {person.latitude && person.longitude && (
              <p><strong>Coordinates:</strong> {person.latitude.toFixed(6)}, {person.longitude.toFixed(6)}</p>
            )}
          </div>
          
          {/* Map */}
          {person.latitude && person.longitude && (
            <div>
              <h4>🗺️ Home Location</h4>
              <div className="map-container">
                <MapContainer 
                  center={[person.latitude, person.longitude]} 
                  zoom={15} 
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
                  />
                  <Marker position={[person.latitude, person.longitude]} />
                </MapContainer>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Persons */}
      <div className="form-container">
        <h3>👨‍👩‍👧‍👦 Related Persons</h3>
        
        {relatedPersons.length > 0 && (
          <div className="related-persons">
            {relatedPersons.map(related => (
              <div key={related.id} className="related-person-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{related.name}</strong>
                    <span style={{ 
                      marginLeft: '1rem', 
                      padding: '0.25rem 0.5rem', 
                      backgroundColor: '#007bff', 
                      color: 'white', 
                      borderRadius: '12px', 
                      fontSize: '0.8rem' 
                    }}>
                      {related.relationType}
                    </span>
                    {related.relationPdfPath && (
                      <a 
                        href={`/uploads/${related.relationPdfPath}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ marginLeft: '1rem', color: '#007bff' }}
                      >
                        📄 View Document
                      </a>
                    )}
                  </div>
                  <button 
                    onClick={() => handleDeleteRelated(related.id)}
                    className="btn btn-danger"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add New Related Person Form */}
        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
          <h4>➕ Add Related Person</h4>
          <form onSubmit={handleAddRelated}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  value={newRelated.name}
                  onChange={(e) => setNewRelated({ ...newRelated, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Relation Type:</label>
                <select
                  value={newRelated.relationType}
                  onChange={(e) => setNewRelated({ ...newRelated, relationType: e.target.value })}
                  required
                >
                  <option value="">Select relation...</option>
                  {relationTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Relation Document (PDF):</label>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setSelectedRelationFile(e.target.files[0])}
              />
            </div>
            <button type="submit" className="btn">
              ➕ Add Related Person
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default PersonDetail;
