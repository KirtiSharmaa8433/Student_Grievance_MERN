import { useEffect, useState } from "react";

const GrievanceForm = ({ onSubmit, editingGrievance, cancelEdit }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Academic",
    status: "Pending"
  });

  useEffect(() => {
    if (editingGrievance) {
      setFormData({
        title: editingGrievance.title,
        description: editingGrievance.description,
        category: editingGrievance.category,
        status: editingGrievance.status
      });
    } else {
      setFormData({
        title: "",
        description: "",
        category: "Academic",
        status: "Pending"
      });
    }
  }, [editingGrievance]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>{editingGrievance ? "Update Grievance" : "Submit Grievance"}</h3>

      <input
        type="text"
        name="title"
        placeholder="Enter grievance title"
        value={formData.title}
        onChange={handleChange}
        required
      />

      <textarea
        name="description"
        placeholder="Enter grievance description"
        value={formData.description}
        onChange={handleChange}
        required
      />

      <select
        name="category"
        value={formData.category}
        onChange={handleChange}
      >
        <option value="Academic">Academic</option>
        <option value="Hostel">Hostel</option>
        <option value="Transport">Transport</option>
        <option value="Other">Other</option>
      </select>

      <select
        name="status"
        value={formData.status}
        onChange={handleChange}
      >
        <option value="Pending">Pending</option>
        <option value="Resolved">Resolved</option>
      </select>

      <div style={{ display: "flex", gap: "10px" }}>
        <button type="submit">
          {editingGrievance ? "Update" : "Submit"}
        </button>

        {editingGrievance && (
          <button type="button" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default GrievanceForm;