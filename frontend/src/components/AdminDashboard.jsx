import React, { useState, useEffect, useCallback } from 'react';
import SellerStepper from './SellerStepper';

const AdminDashboard = ({ token, onLogout, showToast }) => {
  const [sellers, setSellers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  const fetchSellers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/sellers?page=${currentPage}&limit=10`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve sellers.');
      }
      
      setSellers(data.sellers || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalItems(data.pagination?.totalItems || 0);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, currentPage, showToast]);

  useEffect(() => {
    if (!showRegisterForm) {
      fetchSellers();
    }
  }, [fetchSellers, showRegisterForm]);

  if (showRegisterForm) {
    return (
      <div className="dashboard-container">
        <SellerStepper
          token={token}
          onComplete={() => setShowRegisterForm(false)}
          onCancel={() => setShowRegisterForm(false)}
          showToast={showToast}
        />
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h2 style={{ fontSize: '1.85rem', color: '#fff' }}>Sellers Portal Management</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            System contains {totalItems} registered node seller(s)
          </p>
        </div>
        
        <button type="button" className="btn btn-primary" onClick={() => setShowRegisterForm(true)}>
          + Add New Seller
        </button>
      </div>

      {loading ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Querying server profiles...</p>
        </div>
      ) : sellers.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>No seller nodes registered in database. Click Add New Seller to register.</p>
        </div>
      ) : (
        <>
          <div className="data-table-wrapper glass-panel">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone No</th>
                  <th>Gender</th>
                  <th>Location</th>
                  <th>Skills</th>
                  <th>Created Date</th>
                </tr>
              </thead>
              <tbody>
                {sellers.map((seller) => (
                  <tr key={seller.id || seller._id}>
                    <td style={{ fontWeight: '600' }}>{seller.name}</td>
                    <td>{seller.email}</td>
                    <td>{seller.mobileNo || 'N/A'}</td>
                    <td>{seller.gender || 'N/A'}</td>
                    <td>{`${seller.state || ''}, ${seller.country || ''}`}</td>
                    <td>
                      <div className="skills-container" style={{ gap: '0.25rem' }}>
                        {(seller.skills || []).slice(0, 3).map((skill) => (
                          <span key={skill} className="brand-pill" style={{ fontSize: '0.65rem' }}>
                            {skill}
                          </span>
                        ))}
                        {(seller.skills || []).length > 3 && (
                          <span className="brand-pill" style={{ fontSize: '0.65rem', opacity: 0.7 }}>
                            +{seller.skills.length - 3} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td>{new Date(seller.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Pagination */}
          <div className="pagination">
            <div>
              Showing Page {currentPage} of {totalPages}
            </div>
            <div className="pagination-buttons">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
