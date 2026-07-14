import React, { useState } from 'react';

const PREDEFINED_SKILLS = [
  'Sales', 'Negotiation', 'Logistics', 'Customer Support', 
  'Marketing', 'E-Commerce', 'Inventory Management', 'Accounting'
];

const SellerStepper = ({ token, onComplete, onCancel, showToast }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form Fields State
  const [name, setName] = useState('');
  const [gender, setGender] = useState('Male');
  const [mobileNo, setMobileNo] = useState('');
  
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  
  const [selectedSkills, setSelectedSkills] = useState([]);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const validateStep = () => {
    if (currentStep === 1) {
      if (!name.trim()) return 'Name is required';
      if (!mobileNo.trim()) return 'Mobile number is required';
      if (!/^\d{10}$/.test(mobileNo.trim())) return 'Mobile number must be exactly 10 digits';
    } else if (currentStep === 2) {
      if (!country.trim()) return 'Country is required';
      if (!state.trim()) return 'State is required';
    } else if (currentStep === 3) {
      if (selectedSkills.length === 0) return 'Please select at least one skill';
    } else if (currentStep === 4) {
      if (!email.trim()) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Invalid email address';
      if (!password) return 'Password is required';
      if (password.length < 6) return 'Password must be at least 6 characters long';
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep();
    if (err) {
      showToast(err, 'error');
      return;
    }
    setCurrentStep(currentStep + 1);
  };

  const handlePrev = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateStep();
    if (err) {
      showToast(err, 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/admin/sellers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          gender,
          mobileNo,
          country,
          state,
          skills: selectedSkills,
          email,
          password
        })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create seller');
      }

      showToast('Seller profile created successfully!', 'success');
      onComplete();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2.5rem', width: '100%', maxWidth: '640px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '1.75rem', marginBottom: '2rem', textAlign: 'center' }}>Register New Seller</h2>
      
      {/* Step Progress Tracker */}
      <div className="stepper-header">
        <div className="stepper-line"></div>
        <div className={`stepper-step ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>
          <div className="step-num">1</div>
          <span className="step-label">Profile</span>
        </div>
        <div className={`stepper-step ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>
          <div className="step-num">2</div>
          <span className="step-label">Location</span>
        </div>
        <div className={`stepper-step ${currentStep >= 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''}`}>
          <div className="step-num">3</div>
          <span className="step-label">Skills</span>
        </div>
        <div className={`stepper-step ${currentStep >= 4 ? 'active' : ''} ${currentStep > 4 ? 'completed' : ''}`}>
          <div className="step-num">4</div>
          <span className="step-label">Account</span>
        </div>
      </div>

      {/* Step Form Render */}
      <div style={{ minHeight: '180px', marginBottom: '2rem' }}>
        {currentStep === 1 && (
          <div className="animate-fade">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="brand-form-grid">
              <div className="form-group">
                <label>Gender</label>
                <select className="form-control" value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Others">Others</option>
                </select>
              </div>
              <div className="form-group">
                <label>Mobile Number</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. 9876543210"
                  value={mobileNo}
                  onChange={(e) => setMobileNo(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="animate-fade">
            <div className="form-group">
              <label>Country</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Maharashtra"
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="animate-fade">
            <div className="form-group">
              <label>Choose Skills (Select Multiple)</label>
              <div className="skills-container">
                {PREDEFINED_SKILLS.map((skill) => (
                  <div
                    key={skill}
                    className={`skill-chip ${selectedSkills.includes(skill) ? 'selected' : ''}`}
                    onClick={() => toggleSkill(skill)}
                  >
                    {skill} {selectedSkills.includes(skill) ? '✓' : '+'}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="animate-fade">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="e.g. jane@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Credentials Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Action navigation buttons */}
      <div className="stepper-actions">
        <div>
          {currentStep > 1 ? (
            <button type="button" className="btn btn-secondary" onClick={handlePrev} disabled={loading}>
              Back
            </button>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
          )}
        </div>

        <div>
          {currentStep < 4 ? (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              Next Step →
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Creating Account...' : 'Complete & Save'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerStepper;
