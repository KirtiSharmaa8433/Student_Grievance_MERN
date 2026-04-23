const GrievanceList = ({ grievances, onEdit, onDelete }) => {
  return (
    <div className="card">
      <h3>All Grievances</h3>

      {grievances.length === 0 ? (
        <p>No grievances found.</p>
      ) : (
        grievances.map((item) => (
          <div className="grievance-item" key={item._id}>
            <h4>{item.title}</h4>
            <p><strong>Description:</strong> {item.description}</p>
            <p><strong>Category:</strong> {item.category}</p>
            <p><strong>Status:</strong> {item.status}</p>
            <p><strong>Date:</strong> {new Date(item.date).toLocaleDateString()}</p>

            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => onEdit(item)}>Edit</button>
              <button onClick={() => onDelete(item._id)}>Delete</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default GrievanceList;