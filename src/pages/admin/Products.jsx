import React, { useState } from "react";
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  X,
  Upload,
  ChevronDown,
} from "lucide-react";

export default function AdminProducts() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [editingProduct, setEditingProduct] = useState(null);
  const [hasVariations, setHasVariations] = useState(false);
  const [variationOptions, setVariationOptions] = useState([
    { id: 1, type: "Color" },
  ]);
  const [variationCombos, setVariationCombos] = useState([]);

  const [products, setProducts] = useState([
    {
      id: 1,
      name: "Premium Leather Handbag",
      description: "Exquisite crafted leather handbag with gold hardware",
      category: "Handbags",
      price: 2450,
      stock: 12,
      status: "In Stock",
      image: "https://placehold.co/80x80/E5E7EB/4B5563?text=Bag",
      variations: [],
    },
    {
      id: 2,
      name: "Silk Evening Dress",
      description: "Elegant silk dress perfect for special occasions",
      category: "Dresses",
      price: 890,
      stock: 0,
      status: "Out of Stock",
      image: "https://placehold.co/80x80/FEE2E2/EF4444?text=Dress",
      variations: [],
    },
    {
      id: 3,
      name: "Gold Watch Collection",
      description: "Timeless gold watch with Swiss movement",
      category: "Watches",
      price: 4200,
      stock: 8,
      status: "In Stock",
      image: "https://placehold.co/80x80/DBEAFE/3B82F6?text=Watch",
      variations: [],
    },
  ]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    stock: "",
  });

  const categories = [
    "Handbags",
    "Dresses",
    "Watches",
    "Jewelry",
    "Shoes",
    "Accessories",
  ];

  const generateVariationCombos = () => {
    if (!hasVariations) {
      setVariationCombos([]);
      return;
    }

    const newCombos = [];
    const variationValues = variationOptions.map((option) => ({
      type: option.type,
      values: option.values
        ? option.values
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
        : [],
    }));

    const combine = (index, currentCombo) => {
      if (index === variationValues.length) {
        if (Object.keys(currentCombo).length > 0) {
          const comboId = Object.values(currentCombo).join("-");
          newCombos.push({
            id: comboId,
            values: currentCombo,
            price: "",
            stock: "",
          });
        }
        return;
      }

      const option = variationValues[index];
      if (option.values.length === 0) {
        combine(index + 1, currentCombo);
        return;
      }

      option.values.forEach((value) => {
        combine(index + 1, {
          ...currentCombo,
          [option.type]: value,
        });
      });
    };

    combine(0, {});
    setVariationCombos(newCombos);
  };

  const handleSubmit = () => {
    const newVariations = hasVariations ? variationCombos : [];
    const totalStock = hasVariations
      ? newVariations.reduce(
          (sum, combo) => sum + parseInt(combo.stock || 0),
          0
        )
      : parseInt(formData.stock);
    const productStatus = totalStock > 0 ? "In Stock" : "Out of Stock";

    if (editingProduct) {
      setProducts(
        products.map((p) =>
          p.id === editingProduct.id
            ? {
                ...p,
                ...formData,
                variations: newVariations,
                status: productStatus,
                stock: totalStock,
              }
            : p
        )
      );
      setEditingProduct(null);
    } else {
      const newProduct = {
        id: Date.now(),
        ...formData,
        status: productStatus,
        stock: totalStock,
        image: "https://placehold.co/80x80/F0F0F0/888?text=Product",
        variations: newVariations,
      };
      setProducts([...products, newProduct]);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: "",
      price: "",
      stock: "",
    });
    setHasVariations(false);
    setVariationOptions([{ id: 1, type: "Color", values: "" }]);
    setVariationCombos([]);
    setShowAddForm(false);
    setEditingProduct(null);
  };

  const handleCloseForm = () => {
    if (
      formData.name ||
      formData.description ||
      formData.category ||
      formData.price ||
      formData.stock ||
      hasVariations
    ) {
      setShowConfirmModal(true);
    } else {
      resetForm();
    }
  };

  const handleConfirmClose = (confirmed) => {
    setShowConfirmModal(false);
    if (confirmed) {
      resetForm();
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      stock: product.stock,
    });
    setHasVariations(product.variations.length > 0);
    if (product.variations.length > 0) {
      const uniqueTypes = [
        ...new Set(product.variations.flatMap((v) => Object.keys(v.values))),
      ];
      const initialOptions = uniqueTypes.map((type, index) => ({
        id: index + 1,
        type,
        values: [
          ...new Set(product.variations.map((v) => v.values[type])),
        ].join(", "),
      }));
      setVariationOptions(initialOptions);
      setVariationCombos(product.variations);
    } else {
      setVariationOptions([{ id: 1, type: "Color", values: "" }]);
      setVariationCombos([]);
    }
    setShowAddForm(true);
  };

  const handleDelete = (id) => {
    setProducts(products.filter((p) => p.id !== id));
  };

  const addVariationOption = () => {
    setVariationOptions([
      ...variationOptions,
      { id: Date.now(), type: "", values: "" },
    ]);
  };

  const removeVariationOption = (id) => {
    if (variationOptions.length > 1) {
      setVariationOptions(variationOptions.filter((v) => v.id !== id));
    }
  };

  const updateVariationOption = (id, field, value) => {
    setVariationOptions(
      variationOptions.map((v) => (v.id === id ? { ...v, [field]: value } : v))
    );
  };

  const updateVariationCombo = (id, field, value) => {
    setVariationCombos(
      variationCombos.map((v) => (v.id === id ? { ...v, [field]: value } : v))
    );
  };

  const filteredProducts = products
    .filter((product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "stock":
          return b.stock - a.stock;
        case "price":
          return b.price - a.price;
        default:
          return 0;
      }
    });

  const ConfirmModal = ({ message, onConfirm, onCancel }) => (
    <div className="admin-product-modal-overlay">
      <div className="admin-product-confirm-modal-content">
        <h3 className="admin-product-confirm-modal-title">Discard Changes?</h3>
        <p className="admin-product-confirm-modal-message">{message}</p>
        <div className="admin-product-confirm-modal-actions">
          <button
            onClick={() => onConfirm(true)}
            className="admin-product-btn-confirm"
          >
            Discard
          </button>
          <button
            onClick={() => onCancel(false)}
            className="admin-product-btn-cancel"
          >
            Keep Editing
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="admin-product-products-page">
        {/* Header */}
        <div className="admin-product-page-header">
          <div className="admin-product-header-content">
            <h1 className="admin-product-page-title">Products</h1>
            <p className="admin-product-page-subtitle">
              Manage your product catalog and inventory
            </p>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="admin-product-filters-section">
          <div className="admin-product-search-container">
            <Search size={16} className="admin-product-search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin-product-search-input"
            />
          </div>
          <div className="admin-product-sort-container">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="admin-product-sort-select"
            >
              <option value="name">Sort by Name</option>
              <option value="stock">Sort by Stock</option>
              <option value="price">Sort by Price</option>
            </select>
          </div>
        </div>

        {/* Products Card */}
        <div className="admin-product-content-card">
          <div className="admin-product-card-header">
            <h2 className="admin-product-card-title">Product Catalog</h2>
            <button
              className="admin-product-btn-add"
              onClick={() => setShowAddForm(true)}
            >
              <Plus size={16} />
              Add Product
            </button>
          </div>

          {/* Product List */}
          <div className="admin-product-products-list">
            {filteredProducts.map((product) => (
              <div key={product.id} className="admin-product-product-card">
                <div className="admin-product-product-image">
                  <div className="admin-product-image-placeholder">
                    <img src={product.image} alt={product.name} />
                  </div>
                </div>
                <div className="admin-product-product-info">
                  <h3 className="admin-product-product-name">{product.name}</h3>
                  <p className="admin-product-product-description">
                    {product.description}
                  </p>
                  <div className="admin-product-product-meta">
                    <span className="admin-product-product-category">
                      {product.category}
                    </span>
                    <span className="admin-product-product-price">
                      ${product.price}
                    </span>
                  </div>
                </div>
                <div className="admin-product-product-status">
                  <span
                    className={`admin-product-status-badge ${
                      product.status === "In Stock"
                        ? "admin-product-in-stock"
                        : "admin-product-out-stock"
                    }`}
                  >
                    {product.status}
                  </span>
                  <span className="admin-product-stock-count">
                    {product.stock} units
                  </span>
                </div>
                <div className="admin-product-product-actions">
                  <button
                    className="admin-product-action-btn admin-product-view"
                    title="View"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    className="admin-product-action-btn admin-product-edit"
                    onClick={() => handleEdit(product)}
                    title="Edit"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    className="admin-product-action-btn admin-product-delete"
                    onClick={() => handleDelete(product.id)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add/Edit Product Form Modal */}
      {showAddForm && (
        <div className="admin-product-modal-overlay">
          <div className="admin-product-modal-content">
            <div className="admin-product-modal-header">
              <h2 className="admin-product-modal-title">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                className="admin-product-modal-close"
                onClick={handleCloseForm}
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-product-product-form">
              <div className="admin-product-form-row">
                <div className="admin-product-form-group">
                  <label>Product Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="admin-product-form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-product-form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                />
              </div>

              <div className="admin-product-form-group">
                <label>Product Images</label>
                <div className="admin-product-image-upload">
                  <div className="admin-product-upload-area">
                    <Upload size={24} />
                    <span>Upload product images</span>
                  </div>
                </div>
              </div>

              {/* Variations Toggle */}
              <div className="admin-product-variations-section">
                <div className="admin-product-variations-header">
                  <label className="admin-product-toggle-container">
                    <input
                      type="checkbox"
                      checked={hasVariations}
                      onChange={(e) => setHasVariations(e.target.checked)}
                    />
                    <span className="admin-product-toggle-slider"></span>
                    This product has variations
                  </label>
                </div>

                {!hasVariations && (
                  <div className="admin-product-form-row">
                    <div className="admin-product-form-group">
                      <label>Price</label>
                      <input
                        type="number"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({ ...formData, price: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="admin-product-form-group">
                      <label>Stock</label>
                      <input
                        type="number"
                        value={formData.stock}
                        onChange={(e) =>
                          setFormData({ ...formData, stock: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>
                )}

                {hasVariations && (
                  <>
                    <div className="admin-product-variations-list">
                      <h4>Variation Types</h4>
                      {variationOptions.map((option) => (
                        <div
                          key={option.id}
                          className="admin-product-variation-item"
                        >
                          <div className="admin-product-variation-row">
                            <div className="admin-product-form-group-flex">
                              <label>Type</label>
                              <input
                                type="text"
                                value={option.type}
                                onChange={(e) =>
                                  updateVariationOption(
                                    option.id,
                                    "type",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g., Color, Size"
                              />
                            </div>
                            <div className="admin-product-form-group-flex">
                              <label>Values (comma-separated)</label>
                              <input
                                type="text"
                                value={option.values}
                                onChange={(e) =>
                                  updateVariationOption(
                                    option.id,
                                    "values",
                                    e.target.value
                                  )
                                }
                                placeholder="e.g., Red, Blue, Green"
                              />
                            </div>
                            <button
                              type="button"
                              className="admin-product-remove-variation"
                              onClick={() => removeVariationOption(option.id)}
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="admin-product-add-variation-btn"
                        onClick={addVariationOption}
                      >
                        <Plus size={16} />
                        Add Variation Type
                      </button>
                      <button
                        type="button"
                        className="admin-product-generate-combos-btn"
                        onClick={generateVariationCombos}
                      >
                        Generate Variations
                      </button>
                    </div>

                    {variationCombos.length > 0 && (
                      <div className="admin-product-variation-combos">
                        <h4>Product Combinations</h4>
                        {variationCombos.map((combo) => (
                          <div
                            key={combo.id}
                            className="admin-product-combo-item"
                          >
                            <div className="admin-product-combo-row">
                              <div className="admin-product-combo-info">
                                {Object.entries(combo.values).map(
                                  ([type, value]) => (
                                    <span
                                      key={type}
                                      className="admin-product-combo-badge"
                                    >
                                      {type}: {value}
                                    </span>
                                  )
                                )}
                              </div>
                              <div className="admin-product-form-group-flex">
                                <label>Price</label>
                                <input
                                  type="number"
                                  value={combo.price}
                                  onChange={(e) =>
                                    updateVariationCombo(
                                      combo.id,
                                      "price",
                                      e.target.value
                                    )
                                  }
                                  required
                                />
                              </div>
                              <div className="admin-product-form-group-flex">
                                <label>Stock</label>
                                <input
                                  type="number"
                                  value={combo.stock}
                                  onChange={(e) =>
                                    updateVariationCombo(
                                      combo.id,
                                      "stock",
                                      e.target.value
                                    )
                                  }
                                  required
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="admin-product-form-actions">
                <button
                  type="button"
                  className="admin-product-btn-secondary"
                  onClick={handleCloseForm}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="admin-product-btn-primary"
                  onClick={handleSubmit}
                >
                  {editingProduct ? "Update Product" : "Add Product"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showConfirmModal && (
        <ConfirmModal
          message="Are you sure you want to discard your changes?"
          onConfirm={handleConfirmClose}
          onCancel={handleConfirmClose}
        />
      )}

      <style jsx>{`
        @import url("https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600&display=swap");

        .admin-product-products-page {
          padding: 40px;
          min-height: 100vh;
          background: #fafafa;
          font-family: "Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI",
            Roboto, sans-serif;
          color: #333;
        }

        .admin-product-page-header {
          margin-bottom: 40px;
        }

        .admin-product-page-title {
          font-size: 32px;
          font-weight: 300;
          color: #000;
          margin: 0 0 8px 0;
        }

        .admin-product-page-subtitle {
          font-size: 14px;
          font-weight: 300;
          color: #666;
          margin: 0;
        }

        .admin-product-filters-section {
          display: flex;
          gap: 20px;
          margin-bottom: 32px;
          align-items: center;
        }

        .admin-product-search-container {
          position: relative;
          flex: 1;
          max-width: 400px;
        }

        .admin-product-search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #999;
        }

        .admin-product-search-input {
          width: 100%;
          padding: 12px 16px 12px 44px;
          border: 1px solid #e8e8e8;
          background: white;
          font-size: 14px;
          font-weight: 400;
          color: #333;
          transition: border-color 0.2s ease;
          border-radius: 4px;
        }

        .admin-product-search-input:focus {
          outline: none;
          border-color: #000;
        }

        .admin-product-sort-container {
          position: relative;
        }

        .admin-product-sort-select {
          padding: 12px 40px 12px 16px;
          border: 1px solid #e8e8e8;
          background: white;
          font-size: 14px;
          color: #333;
          cursor: pointer;
          appearance: none;
          min-width: 160px;
          border-radius: 4px;
        }

        .admin-product-sort-select:focus {
          outline: none;
          border-color: #000;
        }

        .admin-product-content-card {
          background: white;
          border: 1px solid #f0f0f0;
          overflow: hidden;
          border-radius: 8px;
        }

        .admin-product-card-header {
          padding: 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #f5f5f5;
        }

        .admin-product-card-title {
          font-size: 18px;
          font-weight: 400;
          color: #000;
          margin: 0;
        }

        .admin-product-btn-add {
          background: #000;
          color: white;
          border: none;
          padding: 12px 20px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: background 0.2s ease;
          border-radius: 4px;
        }

        .admin-product-btn-add:hover {
          background: #333;
        }

        .admin-product-products-list {
          padding: 0;
        }

        .admin-product-product-card {
          display: flex;
          align-items: center;
          padding: 24px 32px;
          border-bottom: 1px solid #f8f8f8;
          transition: background 0.2s ease;
          gap: 20px;
        }

        .admin-product-product-card:last-child {
          border-bottom: none;
        }

        .admin-product-product-card:hover {
          background: #fafafa;
        }

        .admin-product-product-image {
          flex-shrink: 0;
        }

        .admin-product-image-placeholder {
          width: 60px;
          height: 60px;
          background: #f5f5f5;
          border-radius: 4px;
          overflow: hidden;
        }

        .admin-product-image-placeholder img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .admin-product-product-info {
          flex: 1;
          min-width: 0;
        }

        .admin-product-product-name {
          font-size: 16px;
          font-weight: 500;
          color: #000;
          margin: 0 0 4px 0;
          cursor: pointer;
        }

        .admin-product-product-name:hover {
          color: #666;
        }

        .admin-product-product-description {
          font-size: 14px;
          color: #666;
          margin: 0 0 8px 0;
          line-height: 1.4;
        }

        .admin-product-product-meta {
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .admin-product-product-category {
          font-size: 12px;
          color: #999;
          background: #f8f8f8;
          padding: 4px 8px;
          border-radius: 12px;
        }

        .admin-product-product-price {
          font-size: 16px;
          font-weight: 600;
          color: #000;
        }

        .admin-product-product-status {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          margin-right: 20px;
        }

        .admin-product-status-badge {
          padding: 6px 12px;
          font-size: 11px;
          font-weight: 500;
          border-radius: 20px;
          white-space: nowrap;
        }

        .admin-product-status-badge.admin-product-in-stock {
          background: #f0f9f0;
          color: #2d8f2d;
        }

        .admin-product-status-badge.admin-product-out-stock {
          background: #fdf2f2;
          color: #d32f2f;
        }

        .admin-product-stock-count {
          font-size: 12px;
          color: #999;
        }

        .admin-product-product-actions {
          display: flex;
          gap: 8px;
        }

        .admin-product-action-btn {
          width: 36px;
          height: 36px;
          border: none;
          background: #f8f8f8;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          transition: all 0.2s ease;
        }

        .admin-product-action-btn.admin-product-view {
          color: #666;
        }

        .admin-product-action-btn.admin-product-view:hover {
          background: #e8f4fd;
          color: #1976d2;
        }

        .admin-product-action-btn.admin-product-edit {
          color: #666;
        }

        .admin-product-action-btn.admin-product-edit:hover {
          background: #fef7e6;
          color: #d4940b;
        }

        .admin-product-action-btn.admin-product-delete {
          color: #666;
        }

        .admin-product-action-btn.admin-product-delete:hover {
          background: #fdf2f2;
          color: #d32f2f;
        }

        /* Modal Styles */
        .admin-product-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.3);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .admin-product-modal-content {
          background: white;
          border-radius: 8px;
          width: 100%;
          max-width: 800px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
        }

        .admin-product-modal-header {
          padding: 32px 32px 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .admin-product-modal-title {
          font-size: 24px;
          font-weight: 400;
          color: #000;
          margin: 0;
        }

        .admin-product-modal-close {
          background: none;
          border: none;
          cursor: pointer;
          color: #666;
          padding: 8px;
          border-radius: 4px;
        }

        .admin-product-modal-close:hover {
          background: #f8f8f8;
        }

        .admin-product-product-form {
          padding: 0 32px 32px;
        }

        .admin-product-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .admin-product-form-group {
          margin-bottom: 24px;
        }

        .admin-product-form-group-flex {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .admin-product-form-group label {
          display: block;
          font-size: 13px;
          font-weight: 500;
          color: #333;
          margin-bottom: 8px;
        }

        .admin-product-form-group-flex label {
          font-size: 13px;
          font-weight: 500;
          color: #333;
        }

        .admin-product-form-group input,
        .admin-product-form-group select,
        .admin-product-form-group textarea,
        .admin-product-form-group-flex input {
          width: 100%;
          padding: 12px 16px;
          border: 1px solid #e8e8e8;
          font-size: 14px;
          color: #333;
          background: white;
          transition: border-color 0.2s ease;
          border-radius: 4px;
        }

        .admin-product-form-group input:focus,
        .admin-product-form-group select:focus,
        .admin-product-form-group textarea:focus,
        .admin-product-form-group-flex input:focus {
          outline: none;
          border-color: #000;
        }

        .admin-product-form-group textarea {
          resize: vertical;
          font-family: inherit;
        }

        .admin-product-image-upload {
          border: 2px dashed #e8e8e8;
          border-radius: 4px;
          padding: 40px 20px;
          text-align: center;
          cursor: pointer;
          transition: border-color 0.2s ease;
        }

        .admin-product-image-upload:hover {
          border-color: #ccc;
        }

        .admin-product-upload-area {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          color: #666;
        }

        .admin-product-variations-section {
          margin-top: 32px;
          padding-top: 32px;
          border-top: 1px solid #f5f5f5;
        }

        .admin-product-variations-header {
          margin-bottom: 24px;
        }

        .admin-product-toggle-container {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          color: #333;
        }

        .admin-product-toggle-container input[type="checkbox"] {
          display: none;
        }

        .admin-product-toggle-slider {
          width: 48px;
          height: 24px;
          background: #e8e8e8;
          border-radius: 12px;
          position: relative;
          transition: background 0.2s ease;
        }

        .admin-product-toggle-slider::before {
          content: "";
          position: absolute;
          top: 2px;
          left: 2px;
          width: 20px;
          height: 20px;
          background: white;
          border-radius: 50%;
          transition: transform 0.2s ease;
        }

        .admin-product-toggle-container
          input[type="checkbox"]:checked
          + .admin-product-toggle-slider {
          background: #000;
        }

        .admin-product-toggle-container
          input[type="checkbox"]:checked
          + .admin-product-toggle-slider::before {
          transform: translateX(24px);
        }

        .admin-product-variations-list h4,
        .admin-product-variation-combos h4 {
          font-size: 16px;
          font-weight: 500;
          color: #000;
          margin: 0 0 16px 0;
        }

        .admin-product-variation-combos {
          margin-top: 32px;
        }

        .admin-product-variation-item {
          margin-bottom: 16px;
          padding: 20px;
          background: #fafafa;
          border-radius: 4px;
        }

        .admin-product-variation-row {
          display: grid;
          grid-template-columns: 2fr 3fr auto;
          gap: 12px;
          align-items: center;
        }

        .admin-product-remove-variation {
          background: #fdf2f2;
          color: #d32f2f;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 4px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .admin-product-remove-variation:hover {
          background: #f5c2c2;
        }

        .admin-product-add-variation-btn,
        .admin-product-generate-combos-btn {
          background: #f8f8f8;
          color: #000;
          border: none;
          padding: 12px 20px;
          font-size: 13px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border-radius: 4px;
          transition: background 0.2s ease;
          margin-top: 12px;
          margin-right: 12px;
        }

        .admin-product-add-variation-btn:hover,
        .admin-product-generate-combos-btn:hover {
          background: #f0f0f0;
        }

        .admin-product-combo-item {
          margin-bottom: 16px;
          padding: 16px;
          background: #fafafa;
          border-radius: 4px;
        }

        .admin-product-combo-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 16px;
          align-items: center;
        }

        .admin-product-combo-info {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .admin-product-combo-badge {
          background: #e8e8e8;
          color: #666;
          font-size: 12px;
          padding: 4px 8px;
          border-radius: 4px;
        }

        .admin-product-form-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid #f5f5f5;
        }

        .admin-product-btn-primary,
        .admin-product-btn-secondary {
          padding: 12px 24px;
          font-size: 14px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          border-radius: 4px;
          transition: all 0.2s ease;
        }

        .admin-product-btn-primary {
          background: #000;
          color: white;
        }

        .admin-product-btn-primary:hover {
          background: #333;
        }

        .admin-product-btn-secondary {
          background: transparent;
          color: #666;
          border: 1px solid #e0e0e0;
        }

        .admin-product-btn-secondary:hover {
          background: #f8f8f8;
          color: #000;
        }

        /* Confirm Modal Styles */
        .admin-product-confirm-modal-content {
          background: white;
          padding: 32px;
          border-radius: 12px;
          max-width: 450px;
          text-align: center;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        }

        .admin-product-confirm-modal-title {
          font-size: 20px;
          font-weight: 500;
          margin-bottom: 8px;
        }

        .admin-product-confirm-modal-message {
          font-size: 14px;
          color: #666;
          margin-bottom: 24px;
        }

        .admin-product-confirm-modal-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .admin-product-btn-confirm,
        .admin-product-btn-cancel {
          width: 100%;
          padding: 12px;
          font-size: 14px;
          font-weight: 600;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }

        .admin-product-btn-confirm {
          background: #007aff;
          color: white;
        }

        .admin-product-btn-confirm:hover {
          background: #005acb;
        }

        .admin-product-btn-cancel {
          background: #e8e8e8;
          color: #333;
        }

        .admin-product-btn-cancel:hover {
          background: #d8d8d8;
        }

        @media (max-width: 768px) {
          .admin-product-products-page {
            margin-left: 0;
            padding: 80px 20px 20px;
          }

          .admin-product-filters-section {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
          }

          .admin-product-search-container {
            max-width: none;
          }

          .admin-product-card-header {
            padding: 24px 20px;
          }

          .admin-product-product-card {
            flex-direction: column;
            align-items: flex-start;
            padding: 20px;
            gap: 16px;
          }

          .admin-product-product-status,
          .admin-product-product-actions {
            align-self: stretch;
            justify-content: space-between;
          }

          .admin-product-product-actions {
            justify-content: flex-end;
          }

          .admin-product-form-row {
            grid-template-columns: 1fr;
          }

          .admin-product-variation-row {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .admin-product-modal-content {
            margin: 20px;
            max-height: calc(100vh - 40px);
          }

          .admin-product-modal-header,
          .admin-product-product-form {
            padding-left: 20px;
            padding-right: 20px;
          }
        }
      `}</style>
    </>
  );
}
