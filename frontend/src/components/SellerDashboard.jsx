import React, { useState, useEffect, useCallback } from 'react';

const SellerDashboard = ({ token, onLogout, showToast }) => {
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form Fields State
  const [productName, setProductName] = useState('');
  const [productDesc, setProductDesc] = useState('');
  const [brands, setBrands] = useState([
    { name: '', detail: '', price: '', imageFile: null, previewUrl: '' }
  ]);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/seller/products?page=${currentPage}&limit=9`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to retrieve products.');
      }

      setProducts(data.products || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, currentPage, showToast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleAddBrandRow = () => {
    setBrands([...brands, { name: '', detail: '', price: '', imageFile: null, previewUrl: '' }]);
  };

  const handleRemoveBrandRow = (index) => {
    if (brands.length === 1) return;
    const updated = brands.filter((_, idx) => idx !== index);
    setBrands(updated);
  };

  const handleBrandFieldChange = (index, field, value) => {
    const updated = [...brands];
    updated[index][field] = value;
    setBrands(updated);
  };

  const handleFileChange = (index, file) => {
    if (!file) return;
    const updated = [...brands];
    updated[index].imageFile = file;
    updated[index].previewUrl = URL.createObjectURL(file);
    setBrands(updated);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();

    // Validations
    if (!productName.trim() || !productDesc.trim()) {
      showToast('Product name and description are required', 'error');
      return;
    }

    let validationErr = null;
    brands.forEach((brand, idx) => {
      if (!brand.name.trim()) {
        validationErr = `Brand [${idx + 1}] name is required`;
      }
      const price = parseFloat(brand.price);
      if (isNaN(price) || price < 0) {
        validationErr = `Brand [${idx + 1}] price must be a positive number`;
      }
    });

    if (validationErr) {
      showToast(validationErr, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('name', productName);
      form.append('description', productDesc);

      // Map brands details for JSON stringification
      const brandsDetails = brands.map((b) => ({
        name: b.name,
        detail: b.detail,
        price: parseFloat(b.price)
      }));
      form.append('brands', JSON.stringify(brandsDetails));

      // Append image files sequentially
      brands.forEach((b) => {
        if (b.imageFile) {
          form.append('images', b.imageFile);
        } else {
          // Send an empty blob or trigger mapping placeholder in backend
          form.append('images', new Blob([]), '');
        }
      });

      const response = await fetch('/api/seller/products', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: form
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add product');
      }

      showToast('Product saved successfully', 'success');
      setShowAddModal(false);
      
      // Reset Form
      setProductName('');
      setProductDesc('');
      setBrands([{ name: '', detail: '', price: '', imageFile: null, previewUrl: '' }]);
      
      // Refresh list
      fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product and all associated brands?')) {
      return;
    }

    try {
      const response = await fetch(`/api/seller/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Delete operation failed');
      }

      showToast('Product deleted successfully', 'success');
      fetchProducts();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleViewPDF = (productId) => {
    // Open the PDF stream directly in a new tab with Bearer authorization injected
    // Since browser tabs can't easily send custom headers, we can fetch the PDF, create a blob URL and open it!
    // This is the correct, standard way to handle custom authorization headers when loading blobs.
    setLoading(true);
    fetch(`/api/seller/products/${productId}/pdf`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then((res) => {
        if (!res.ok) throw new Error('PDF Generation failed');
        return res.blob();
      })
      .then((blob) => {
        const fileUrl = URL.createObjectURL(blob);
        window.open(fileUrl);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  const calculateTotalPrice = (item) => {
    return (item.brands || []).reduce((acc, b) => acc + (parseFloat(b.price) || 0), 0);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h2 style={{ fontSize: '1.85rem', color: '#fff' }}>My Products Catalog</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Manage product specs and specifications sheets
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          + Add Product
        </button>
      </div>

      {loading && products.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Querying product entries...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>No products in your catalog. Click Add Product to upload one.</p>
        </div>
      ) : (
        <>
          <div className="product-grid">
            {products.map((item) => (
              <div key={item._id} className="product-card glass-panel">
                <div className="product-card-header">
                  <h3 style={{ color: '#fff' }}>{item.name}</h3>
                  <p>{item.description}</p>
                  
                  <div className="brand-pills">
                    {(item.brands || []).map((b) => (
                      <span key={b._id} className="brand-pill">
                        {b.name} (INR {b.price})
                      </span>
                    ))}
                  </div>
                </div>

                <div className="product-card-footer">
                  <div>
                    <span style={{ fontSize: '0.75rem', display: 'block', color: 'var(--text-muted)' }}>Total Value</span>
                    <span className="product-price">INR {calculateTotalPrice(item).toFixed(2)}</span>
                  </div>

                  <div className="product-card-actions">
                    <button type="button" className="btn btn-secondary" style={{ padding: '0.5rem' }} title="View PDF" onClick={() => handleViewPDF(item._id)}>
                      📄 PDF
                    </button>
                    <button type="button" className="btn btn-danger" style={{ padding: '0.5rem' }} title="Delete Product" onClick={() => handleDeleteProduct(item._id)}>
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          <div className="pagination" style={{ marginTop: '2.5rem' }}>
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

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
            
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Add Product Details</h2>
            
            <form onSubmit={handleProductSubmit}>
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Logitech Mouse G502"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="form-group">
                <label>Product Description</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Describe core characteristics..."
                  value={productDesc}
                  onChange={(e) => setProductDesc(e.target.value)}
                  disabled={submitting}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ marginTop: '1.5rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.15rem' }}>Brands list</h3>
                <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }} onClick={handleAddBrandRow} disabled={submitting}>
                  + Add Brand
                </button>
              </div>

              {/* Dynamic Brands Form List */}
              <div style={{ maxHeight: '280px', overflowY: 'auto', marginBottom: '1.5rem', paddingRight: '0.5rem' }}>
                {brands.map((brand, idx) => (
                  <div key={idx} className="brand-form-row">
                    {brands.length > 1 && (
                      <button type="button" className="brand-remove-btn" onClick={() => handleRemoveBrandRow(idx)} disabled={submitting}>
                        Remove
                      </button>
                    )}
                    
                    <div className="brand-form-grid">
                      <div className="form-group">
                        <label>Brand Name</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Dell"
                          value={brand.name}
                          onChange={(e) => handleBrandFieldChange(idx, 'name', e.target.value)}
                          disabled={submitting}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Price (INR)</label>
                        <input
                          type="number"
                          className="form-control"
                          placeholder="1000"
                          value={brand.price}
                          onChange={(e) => handleBrandFieldChange(idx, 'price', e.target.value)}
                          disabled={submitting}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                      <label>Details / Specifications</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Optical mouse with warranty"
                        value={brand.detail}
                        onChange={(e) => handleBrandFieldChange(idx, 'detail', e.target.value)}
                        disabled={submitting}
                      />
                    </div>

                    <div className="brand-upload-group">
                      <div className="image-preview-box">
                        {brand.previewUrl ? (
                          <img src={brand.previewUrl} alt="Upload preview" />
                        ) : (
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Image</span>
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          id={`brand-file-${idx}`}
                          onChange={(e) => handleFileChange(idx, e.target.files[0])}
                          disabled={submitting}
                        />
                        <label htmlFor={`brand-file-${idx}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', cursor: 'pointer' }}>
                          Upload image
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddModal(false)} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} disabled={submitting}>
                  {submitting ? 'Saving Specifications...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerDashboard;
