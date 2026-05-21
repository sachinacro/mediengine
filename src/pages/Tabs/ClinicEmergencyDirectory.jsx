import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addClinicContact,
  fetchClinicContacts,
  deleteClinicContact,
  updateClinicContact,
} from "../../redux/Slices/supportSlice";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { confirmAlert } from "react-confirm-alert";

const ClinicEmergencyDirectory = () => {
  const dispatch = useDispatch();
  const { currentClinic } = useSelector((state) => state.clinic);
  const { user } = useSelector((state) => state.auth);
  const { loading, message, error, contacts } = useSelector(
    (state) => state.support
  );

  const formatCategoryName = (text = "") =>
    text.replace(/([A-Z])/g, " $1").trim();

  // FIXED category list on top
  const fixedCategories = [
    "MedicalAndLegal",
    "Operations",
    "Supplies",
    "WasteAndCompliance",
    "Communication",
    "Other",
  ];

  const [formData, setFormData] = useState({
    section: "",
    customCategory: "",
    role: "",
    name: "",
    phone: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
    role: "",
    name: "",
    phone: "",
  });

  useEffect(() => {
    if (currentClinic?._id) {
      dispatch(fetchClinicContacts(currentClinic._id));
    }
  }, [dispatch, currentClinic]);

  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setFormData((prev) => ({ ...prev, [name]: value }));
  // };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // 🚫 ROLE SHOULD BE LETTERS + SPACES ONLY
    if (name === "role") {
      // allow only A–Z and space
      if (!/^[A-Za-z\s]*$/.test(value)) return;
    }
    // Number–only validation for phone fields
    if (name === "phone") {
      // allow only digits
      if (!/^\d*$/.test(value)) return;

      // optional: limit size (e.g., max 10 digits)
      if (value.length > 10) return;
    }

    // Allow Only Letters for name (optional)
    if (name === "name") {
      if (!/^[A-Za-z\s]*$/.test(value)) return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ADD CONTACT
  const handleAddContact = async () => {
    // trim everything first
    const section = (formData.section || "").trim();
    const customCategory = (formData.customCategory || "").trim();
    const role = (formData.role || "").trim();
    const name = (formData.name || "").trim();
    const phone = (formData.phone || "").trim();

    // basic presence
    if (!section || !role || !name || !phone) {
      toast.warn("Please fill all required fields.");
      return;
    }

    // custom category required when "Other"
    if (section === "Other" && !customCategory) {
      toast.warn("Custom category is required.");
      return;
    }

    // name validation
    if (!/^[A-Za-z\s]+$/.test(name)) {
      toast.error("Name should contain only letters and spaces.");
      return;
    }

    // role validation
    if (!/^[A-Za-z0-9\s\-_.]+$/.test(role)) {
      toast.error("Please enter a valid role.");
      return;
    }

    // phone validation
    if (!/^\d{10}$/.test(phone)) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }

    try {
      await dispatch(
        addClinicContact({
          clinicId: currentClinic?._id,
          doctorId: user?._id,
          category: section,
          customCategory: section === "Other" ? customCategory : undefined,
          role,
          name,
          phone,
        })
      ).unwrap();

      toast.success("Contact added successfully.");

      // reset form
      setFormData({
        section: "",
        customCategory: "",
        role: "",
        name: "",
        phone: "",
      });
    } catch (err) {
      console.error("❌ Add Contact Failed:", err);
      toast.error(err?.message || "Failed to add contact. Please try again.");
    }
  };

  const handleEditClick = (contact) => {
    setEditingId(contact._id);
    setEditData({
      role: contact.role,
      name: contact.name,
      phone: contact.phone,
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    // 📱 Phone validation
    if (name === "phone") {
      // only digits
      if (!/^\d*$/.test(value)) return;

      // max 10 digits
      if (value.length > 10) return;

      // must start with 6–9
      if (value.length > 0 && !/^[6-9]/.test(value)) return;
    }

    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async (contactId) => {
    try {
      await dispatch(
        updateClinicContact({
          clinicId: currentClinic._id,
          contactId,
          updatedData: editData,
        })
      ).unwrap();

      setEditingId(null);
      dispatch(fetchClinicContacts(currentClinic._id));

      toast.success("Contact updated successfully ✅");
    } catch (err) {
      console.error("❌ Update Contact Failed:", err);
      toast.error(
        err?.message ||
          err?.response?.data?.message ||
          "Failed to update contact"
      );
    }
  };

  const handleDelete = (contactId) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="confirm-overlay">
          <div className="confirm-card">
            <h3>Delete Contact</h3>

            <p className="confirm-text">
              Are you sure you want to delete this contact?
              <br />
              <span>This action cannot be undone.</span>
            </p>

            <div className="confirm-actions">
              <button className="btn-outline" onClick={onClose}>
                Cancel
              </button>

              <button
                className="btn-danger"
                onClick={async () => {
                  try {
                    await dispatch(
                      deleteClinicContact({
                        clinicId: currentClinic._id,
                        contactId,
                      })
                    ).unwrap();

                    toast.success("Contact deleted successfully 🗑️");
                    dispatch(fetchClinicContacts(currentClinic._id));
                  } catch (err) {
                    console.error("❌ Delete Contact Failed:", err);
                    toast.error(
                      err?.message ||
                        err?.response?.data?.message ||
                        "Failed to delete contact"
                    );
                  } finally {
                    onClose();
                  }
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ),
    });
  };

  // Group contacts dynamically by backend
  const groupedContacts = contacts.reduce((acc, contact) => {
    const category = contact.category || "Uncategorized";
    if (!acc[category]) acc[category] = [];
    acc[category].push(contact);
    return acc;
  }, {});

  // Dynamic categories from backend that are NOT fixed
  const backendCategories = Object.keys(groupedContacts).filter(
    (cat) => !fixedCategories.includes(cat)
  );

  // FINAL category list used for display sections:
  // Fixed first → backend dynamic next
  const allCategories = [...fixedCategories, ...backendCategories];

  return (
    <div className="directory-page">
      <h1 className="title">Clinic Emergency & Support Directory</h1>
      <p className="subtitle">
        Manage and view critical support contacts for your clinic.
      </p>

      {loading && <p className="loading">Loading...</p>}
      {message && <p className="message success">{message}</p>}
      {error && <p className="message error">{error}</p>}

      {/* Add Contact Section */}
      <div className="form-card">
        <h2>Add New Contact</h2>
        <div className="form-grid">
          {/* Category Dropdown */}
          <select
            name="section"
            value={formData.section}
            onChange={handleChange}
          >
            <option value="">Select Category</option>

            {fixedCategories.map((sec) => (
              <option key={sec} value={sec}>
                {formatCategoryName(sec)}
              </option>
            ))}
          </select>

          {/* Custom Category Input */}
          {formData.section === "Other" && (
            <input
              type="text"
              name="customCategory"
              placeholder="Enter custom category"
              value={formData.customCategory}
              onChange={handleChange}
            />
          )}

          <input
            type="text"
            name="role"
            placeholder="Role"
            value={formData.role}
            onChange={handleChange}
          />
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={formData.name}
            onChange={handleChange}
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
          />

          <button className="btn add" onClick={handleAddContact}>
            save
          </button>
        </div>
      </div>

      {/* Contact Sections */}
      <div className="contact-section">
        {allCategories.map((section) => {
          const contactsInSection = groupedContacts[section] || [];

          return (
            <div key={section} className="contact-box">
              <div className="box-header">
                {/* <h3>{section}</h3> */}
                <h3>{formatCategoryName(section)}</h3>
                <span className="badge">{contactsInSection.length}</span>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Role</th>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {contactsInSection.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="empty">
                          No contacts yet
                        </td>
                      </tr>
                    ) : (
                      contactsInSection.map((c) => (
                        <tr key={c._id}>
                          {editingId === c._id ? (
                            <>
                              <td>
                                <input
                                  name="role"
                                  value={editData.role}
                                  onChange={handleEditChange}
                                />
                              </td>
                              <td>
                                <input
                                  name="name"
                                  value={editData.name}
                                  onChange={handleEditChange}
                                />
                              </td>
                              <td>
                                <input
                                  type="tel"
                                  name="phone"
                                  value={editData.phone}
                                  onChange={handleEditChange}
                                  maxLength={10}
                                />
                              </td>
                              <td className="actions">
                                <button
                                  className="btn save"
                                  onClick={() => handleUpdate(c._id)}
                                >
                                  Save
                                </button>
                                <button
                                  className="btn cancel"
                                  onClick={() => setEditingId(null)}
                                >
                                  Cancel
                                </button>
                              </td>
                            </>
                          ) : (
                            <>
                              <td>{c.role}</td>
                              <td>{c.name}</td>
                              <td>{c.phone}</td>
                              <td className="actions">
                                <button
                                  className="btn edit"
                                  onClick={() => handleEditClick(c)}
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn delete"
                                  onClick={() => handleDelete(c._id)}
                                >
                                  Delete
                                </button>
                              </td>
                            </>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* Internal CSS */}
      <style>{`
        .directory-page {
          max-width: 1300px;
          margin: 40px auto;
          background: #f9fafb;
          padding: 30px;
          border-radius: 16px;
          font-family: "Poppins", sans-serif;
        }

        .title {
          text-align: center;
          color: #2b6cb0;
          font-weight: 700;
          font-size: 1.8rem;
          margin-bottom: 8px;
        }

        .subtitle {
          text-align: center;
          color: #4a5568;
          margin-bottom: 30px;
        }

        .form-card {
          background: #fff;
          border-radius: 12px;
          padding: 20px 25px;
          box-shadow: 0 3px 10px rgba(0,0,0,0.08);
          margin-bottom: 40px;
        }

        .form-card h2 {
          color: #2d3748;
          font-size: 1.2rem;
          margin-bottom: 15px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 12px;
        }

        .form-grid input, .form-grid select {
          padding: 10px 12px;
          border: 1px solid #cbd5e0;
          border-radius: 8px;
          font-size: 14px;
          transition: 0.2s;
        }

        .form-grid input:focus, .form-grid select:focus {
          border-color: #3182ce;
          box-shadow: 0 0 0 3px rgba(49,130,206,0.1);
        }

        .btn {
          border: none;
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 14px;
          cursor: pointer;
          transition: 0.3s;
          font-weight: 500;
        }

        .btn.add {
          background: #3182ce;
          color: #fff;
        }
        .btn.add:hover { background: #2b6cb0; }

        .contact-section {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .contact-box {
          background: #fff;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }

        .box-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #e2e8f0;
          margin-bottom: 12px;
          padding-bottom: 6px;
        }

        .box-header h3 {
          font-size: 1rem;
          color: #2b6cb0;
          font-weight: 600;
        }

        .badge {
          background: #e2e8f0;
          border-radius: 20px;
          padding: 4px 10px;
          color: #2d3748;
          font-weight: 600;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          table-layout: fixed;
        }

        th, td {
          padding: 10px;
          text-align: left;
          border-bottom: 1px solid #edf2f7;
          font-size: 0.9rem;
          vertical-align: middle;
        }

        th:nth-child(1), td:nth-child(1) { width: 25%; }
        th:nth-child(2), td:nth-child(2) { width: 30%; }
        th:nth-child(3), td:nth-child(3) { width: 25%; }
        th:nth-child(4), td:nth-child(4) { width: 20%; }

        th {
          background: #f1f5f9;
          color: #2d3748;
          font-weight: 600;
        }

        td input {
          width: 100%;
          padding: 8px 10px;
          border: 1px solid #cbd5e0;
          border-radius: 6px;
          font-size: 14px;
          box-sizing: border-box;
        }

        td input:focus {
          border-color: #3182ce;
          outline: none;
          box-shadow: 0 0 0 2px rgba(49,130,206,0.1);
        }

        .actions {
          display: flex;
          gap: 8px;
        }

        .btn.edit { background: #4299e1; color: white; }
        .btn.edit:hover { background: #2b6cb0; }

        .btn.delete { background: #f56565; color: white; }
        .btn.delete:hover { background: #c53030; }

        .btn.save { background: #48bb78; color: white; }
        .btn.save:hover { background: #2f855a; }

        .btn.cancel { background: #a0aec0; color: white; }
        .btn.cancel:hover { background: #718096; }

        .empty {
          text-align: center;
          color: #a0aec0;
          padding: 10px;
        }

        .message {
          text-align: center;
          font-weight: 500;
          margin-bottom: 15px;
        }

        .success { color: #38a169; }
        .error { color: #e53e3e; }
      `}</style>
    </div>
  );
};

export default ClinicEmergencyDirectory;
