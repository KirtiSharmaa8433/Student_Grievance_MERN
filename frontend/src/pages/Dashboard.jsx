import { useEffect, useState } from "react";
import API from "../api";
import Navbar from "../components/Navbar";
import GrievanceForm from "../components/GrievanceForm";
import GrievanceList from "../components/GrievanceList";

const Dashboard = () => {
  const [grievances, setGrievances] = useState([]);
  const [editingGrievance, setEditingGrievance] = useState(null);
  const [searchTitle, setSearchTitle] = useState("");
  const [message, setMessage] = useState("");

  const fetchGrievances = async () => {
    try {
      const res = await API.get("/api/grievances");
      setGrievances(res.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unauthorized access");
    }
  };

  useEffect(() => {
    fetchGrievances();
  }, []);

  const handleSubmit = async (formData) => {
    try {
      if (editingGrievance) {
        await API.put(`/api/grievances/${editingGrievance._id}`, formData);
        setMessage("Grievance updated successfully");
      } else {
        await API.post("/api/grievances", formData);
        setMessage("Grievance submitted successfully");
      }

      setEditingGrievance(null);
      fetchGrievances();
    } catch (error) {
      setMessage(error.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/api/grievances/${id}`);
      setMessage("Grievance deleted successfully");
      fetchGrievances();
    } catch (error) {
      setMessage(error.response?.data?.message || "Delete failed");
    }
  };

  const handleSearch = async () => {
    try {
      if (!searchTitle.trim()) {
        fetchGrievances();
        return;
      }

      const res = await API.get(`/api/grievances/search?title=${searchTitle}`);
      setGrievances(res.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Search failed");
    }
  };

  return (
    <>
      <Navbar />

      <div className="container">
        {message && <p className="message">{message}</p>}

        <GrievanceForm
          onSubmit={handleSubmit}
          editingGrievance={editingGrievance}
          cancelEdit={() => setEditingGrievance(null)}
        />

        <div className="card">
          <h3>Search Grievances</h3>
          <input
            type="text"
            placeholder="Search by title"
            value={searchTitle}
            onChange={(e) => setSearchTitle(e.target.value)}
          />
          <button onClick={handleSearch}>Search</button>
        </div>

        <GrievanceList
          grievances={grievances}
          onEdit={setEditingGrievance}
          onDelete={handleDelete}
        />
      </div>
    </>
  );
};

export default Dashboard;