import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addClinicExpense,
  fetchClinicExpenses,
  updateClinicExpense,
  deleteClinicExpense,
} from "../../redux/Slices/expenseSlice";
import { toast } from "react-toastify";
import { confirmAlert } from "react-confirm-alert";

const ClinicExpenseManagement = () => {
  const dispatch = useDispatch();
  const { currentClinic } = useSelector((state) => state.clinic);
  const { user } = useSelector((state) => state.auth);
  const { expenses, message, error, loading } = useSelector(
    (state) => state.expense
  );

  const clinicId = currentClinic?._id || currentClinic?.id;
  const doctorId = user?._id || user?.id;

  const [formData, setFormData] = useState({
    category: "",
    item: "",
    amount: "",
    date: "",
  });

  const [customCategory, setCustomCategory] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
    type: "",
    description: "",
    amount: "",
    date: "",
  });

  const groupedExpenses = expenses.reduce((acc, exp) => {
    const key = exp.type || "Miscellaneous";
    if (!acc[key]) acc[key] = [];
    acc[key].push(exp);
    return acc;
  }, {});

  const [filter, setFilter] = useState("daily"); // daily | monthly | custom
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    if (!clinicId) return;

    if (filter === "custom") {
      if (!startDate || !endDate) return;

      dispatch(
        fetchClinicExpenses({
          clinicId,
          startDate,
          endDate,
        })
      );
    } else {
      dispatch(
        fetchClinicExpenses({
          clinicId,
          filter, // daily | monthly
        })
      );
    }
  }, [clinicId, filter, startDate, endDate, dispatch]);

  const validateItem = (value) => {
    return /^[A-Za-z ]+$/.test(value); // 🔥 only letters & spaces
  };

  const validateAmount = (value) => {
    return /^[0-9]+(\.[0-9]+)?$/.test(value); // 🔥 only numbers / decimal
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "item" && value && !validateItem(value)) {
      toast.warn("Item name should contain only letters and spaces.");
      return;
    }

    if (name === "amount" && value && !validateAmount(value)) {
      toast.warn("Amount must be a valid number.");
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddExpense = async () => {
    const { category, item, amount, date } = formData;

    if (!category || !item || !amount || !date) {
      toast.warn("Please fill in all fields!");
      return;
    }

    const isOther = category === "Other";
    const finalCustomType = isOther ? customCategory.trim() : null;

    if (isOther && !finalCustomType) {
      toast.warn("Please enter custom category!");
      return;
    }

    const payload = {
      type: isOther ? "Other" : category,
      ...(isOther && { customType: finalCustomType }),
      description: item,
      amount: parseFloat(amount),
      date,
    };

    try {
      await dispatch(
        addClinicExpense({
          clinicId,
          doctorId,
          expenseData: payload,
        })
      );

      toast.success("Expense added successfully");

      setFormData({ category: "", item: "", amount: "", date: "" });
      setCustomCategory("");
    } catch (err) {
      toast.error("Failed to add expense");
    }
  };

  const handleEditClick = (exp) => {
    setEditingId(exp._id);
    setEditData({
      type: exp.type === "Other" ? exp.customType : exp.type,
      description: exp.description,
      amount: exp.amount,
      date: exp.date.split("T")[0],
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateExpense = async (expenseId) => {
    const { type, description, amount, date } = editData;

    if (!type || !description || !amount || !date) {
      toast.warn("Please fill all fields.");
      return;
    }

    const isPredefined = allCategories.includes(type) && type !== "Other";

    const finalPayload = {
      description,
      amount: Number(amount),
      date,
      type: isPredefined ? type : "Other",
      customType: isPredefined ? null : type,
    };

    await dispatch(
      updateClinicExpense({
        clinicId,
        expenseId,
        updatedData: finalPayload,
      })
    );

    setEditingId(null);
    toast.success("Expense updated successfully");
  };

  const handleDeleteExpense = (expenseId) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="confirm-overlay">
          <div className="confirm-card">
            {/* Header */}
            <div className="confirm-header">
              {/* <span className="confirm-icon">💸</span> */}
              <h3>Delete Expense</h3>
            </div>

            {/* Message */}
            <p className="confirm-text">
              Are you sure you want to delete this expense?
              <br />
              <span>This action cannot be undone.</span>
            </p>

            {/* Actions */}
            <div className="confirm-actions">
              <button className="btn-outline" onClick={onClose}>
                Cancel
              </button>

              <button
                className="btn-danger"
                onClick={async () => {
                  try {
                    await dispatch(
                      deleteClinicExpense({ clinicId, expenseId })
                    ).unwrap();

                    toast.success("Expense deleted successfully");
                  } catch (err) {
                    toast.error(err?.message || "Failed to delete expense");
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

  const getTotal = (category) =>
    groupedExpenses[category]?.reduce(
      (sum, exp) => sum + Number(exp.amount || 0),
      0
    ) || 0;

  const allCategories = [
    "Other",
    "Staff Expenses",
    "Clinic Overheads",
    "Medical Supplies",
    "Maintenance",
    "Admin & Stationery",
    "Waste & Compliance",
    "Marketing",
    "Miscellaneous",
  ];

  return (
    <div className="expense-wrapper">
      <div className="expense-container">
        <header className="expense-header">
          <h1>Clinic Expense Management</h1>
          <p>Track and manage all clinic expenses in one place</p>
        </header>

        <div className="filter-bar filter-right">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="daily">Today</option>
            <option value="monthly">This Month</option>
            <option value="custom">Custom Range</option>
          </select>

          {filter === "custom" && (
            <>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </>
          )}
        </div>

        {loading && (
          <div className="message loading">
            <span className="spinner"></span> Loading expenses...
          </div>
        )}
        {message && <div className="message success">{message}</div>}
        {error && <div className="message error">{error}</div>}

        {/* ADD FORM */}
        <div className="add-expense-card">
          <h2>Add New Expense</h2>

          <div className="form-grid">
            <div className="input-group">
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="select-input"
              >
                <option value="">Select Category</option>
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {formData.category === "Other" && (
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Enter Custom Category"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                />
              </div>
            )}

            <div className="input-group">
              <input
                type="text"
                name="item"
                placeholder="Expense Item"
                value={formData.item}
                onChange={handleChange}
              />
            </div>

            <div className="input-group">
              <input
                type="number"
                name="amount"
                placeholder="Amount (₹)"
                value={formData.amount}
                onChange={handleChange}
              />
            </div>

            <div className="input-group">
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
              />
            </div>

            <button className="btn add-btn" onClick={handleAddExpense}>
              Add Expense
            </button>
          </div>
        </div>

        {/* EXPENSE LIST */}
        <div className="expense-categories">
          {Object.keys(groupedExpenses).map((category) => {
            const categoryExpenses = groupedExpenses[category];
            const total = getTotal(category);

            return (
              <div key={category} className="category-card">
                <div className="category-header">
                  <h3>{category}</h3>
                  <div className="total-badge">₹{total.toFixed(2)}</div>
                </div>

                <div className="table-container">
                  <table className="expense-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {categoryExpenses.map((exp) => (
                        <tr key={exp._id}>
                          {editingId === exp._id ? (
                            <>
                              <td>
                                <input
                                  type="text"
                                  name="description"
                                  value={editData.description}
                                  onChange={handleEditChange}
                                />
                              </td>

                              <td>
                                <input
                                  type="number"
                                  name="amount"
                                  value={editData.amount}
                                  onChange={handleEditChange}
                                />
                              </td>

                              <td>
                                <input
                                  type="date"
                                  name="date"
                                  value={editData.date}
                                  onChange={handleEditChange}
                                />
                              </td>

                              <td className="action-buttons">
                                <button
                                  className="btn save-btn"
                                  onClick={() => handleUpdateExpense(exp._id)}
                                >
                                  Save
                                </button>

                                <button
                                  className="btn cancel-btn"
                                  onClick={() => setEditingId(null)}
                                >
                                  Cancel
                                </button>
                              </td>
                            </>
                          ) : (
                            <>
                              <td>{exp.description}</td>
                              <td>₹{exp.amount}</td>
                              <td>
                                {new Date(exp.date).toLocaleDateString("en-IN")}
                              </td>

                              <td className="action-buttons">
                                <button
                                  className="btn edit-btn"
                                  onClick={() => handleEditClick(exp)}
                                >
                                  Edit
                                </button>

                                <button
                                  className="btn delete-btn"
                                  onClick={() => handleDeleteExpense(exp._id)}
                                >
                                  Delete
                                </button>
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* ENHANCED MODERN CSS */}
      <style jsx>{`
        .expense-wrapper {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          padding: 2rem 1rem;
          font-family: "Poppins", "Segoe UI", Roboto, sans-serif;
        }

        .expense-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .expense-header {
          text-align: center;
          margin-bottom: 2.5rem;
        }

        .expense-header h1 {
          font-size: 2.2rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 0.5rem 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .expense-header p {
          color: #64748b;
          font-size: 1rem;
          margin: 0;
        }

        .message {
          padding: 0.75rem 1rem;
          border-radius: 12px;
          margin-bottom: 1.5rem;
          font-weight: 500;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .message.loading {
          background: #dbeafe;
          color: #1d4ed8;
        }
        .message.success {
          background: #dcfce7;
          color: #166534;
        }
        .message.error {
          background: #fee2e2;
          color: #991b1b;
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid currentColor;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* Add Expense Card */
        .add-expense-card {
          background: #ffffff;
          border-radius: 18px;
          padding: 1.75rem;
          margin-bottom: 2rem;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
          border: 1px solid #e2e8f0;
        }

        .add-expense-card h2 {
          font-size: 1.35rem;
          color: #2563eb;
          margin: 0 0 1.25rem 0;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 1rem;
          align-items: end;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .input-group input,
        .input-group select {
          padding: 0.75rem 1rem;
          border: 1.8px solid #cbd5e1;
          border-radius: 10px;
          background: #fafcfd;
          font-size: 0.95rem;
          transition: all 0.25s ease;
          width: 100%;
          box-sizing: border-box;
        }

        .input-group input:focus,
        .input-group select:focus {
          outline: none;
          border-color: #2563eb;
          background: #ffffff;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.15);
        }

        .select-input {
          appearance: none;
          background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%236b7280%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E");
          background-repeat: no-repeat;
          background-position: right 0.7rem top 50%;
          background-size: 0.65rem auto;
        }

        /* Category Cards */
        .expense-categories {
          display: grid;
          gap: 1.75rem;
        }

        .category-card {
          background: #ffffff;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.06);
          border: 1px solid #e2e8f0;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .category-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 16px 35px rgba(0, 0, 0, 0.1);
        }

        .category-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 1.5rem;
          background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
          border-bottom: 1px solid #cbd5e1;
        }

        .category-header h3 {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 600;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .total-badge {
          background: #2563eb;
          color: white;
          font-weight: 600;
          font-size: 0.9rem;
          padding: 0.35rem 0.75rem;
          border-radius: 20px;
          min-width: 80px;
          text-align: center;
        }

        .table-container {
          overflow-x: auto;
        }

        .expense-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.9rem;
        }

        .expense-table th {
          background: #f8fafc;
          color: #475569;
          font-weight: 600;
          text-align: left;
          padding: 0.75rem 1rem;
          border-bottom: 2px solid #e2e8f0;
        }

        .expense-table td {
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #e2e8f0;
          vertical-align: middle;
        }

        .expense-table tr:hover {
          background: #f8fafc;
        }

        .item-name {
          font-weight: 500;
          color: #1e293b;
        }

        .amount {
          font-weight: 600;
          color: #dc2626;
        }

        .date {
          color: #64748b;
          font-size: 0.85rem;
        }

        .empty-state {
          text-align: center;
          color: #94a3b8;
          font-style: italic;
          padding: 1.5rem;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .btn {
          padding: 0.4rem 0.75rem;
          border: none;
          border-radius: 8px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.3rem;
          min-width: 60px;
        }

        .add-btn {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          padding: 0.75rem 1rem;
          font-size: 0.95rem;
          font-weight: 600;
        }

        .add-btn:hover {
          background: linear-gradient(135deg, #059669, #047857);
          transform: translateY(-1px);
        }

        .edit-btn {
          background: #3b82f6;
          color: white;
        }

        .edit-btn:hover {
          background: #2563eb;
        }

        .delete-btn {
          background: #ef4444;
          color: white;
        }

        .delete-btn:hover {
          background: #dc2626;
        }

        .save-btn {
          background: #10b981;
          color: white;
        }

        .save-btn:hover {
          background: #059669;
        }

        .cancel-btn {
          background: #94a3b8;
          color: white;
        }

        .cancel-btn:hover {
          background: #64748b;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .expense-header h1 {
            font-size: 1.75rem;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .add-btn {
            width: 100%;
          }

          .category-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }

          .total-badge {
            align-self: flex-end;
          }

          .expense-table th,
          .expense-table td {
            padding: 0.5rem;
            font-size: 0.85rem;
          }

          .action-buttons {
            flex-direction: column;
          }

          .btn {
            font-size: 0.75rem;
            padding: 0.35rem 0.5rem;
          }
        }

        @media (max-width: 480px) {
          .expense-wrapper {
            padding: 1rem;
          }

          .add-expense-card,
          .category-card {
            padding: 1.25rem;
          }

          .expense-header h1 {
            font-size: 1.5rem;
          }
        }
        .filter-bar {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }

        .filter-bar select,
        .filter-bar input {
          padding: 0.6rem 1rem;
          border-radius: 8px;
          border: 1.5px solid #cbd5e1;
          font-size: 0.9rem;
        }

        .filter-right {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
          margin-top: 2rem;
          flex-wrap: wrap;
        }

        .filter-right select,
        .filter-right input {
          padding: 0.55rem 0.9rem;
          border-radius: 8px;
          border: 1.5px solid #cbd5e1;
          font-size: 0.85rem;
        }
      `}</style>
    </div>
  );
};

export default ClinicExpenseManagement;
