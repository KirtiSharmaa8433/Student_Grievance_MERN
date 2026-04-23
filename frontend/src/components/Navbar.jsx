import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const student = JSON.parse(localStorage.getItem("student"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    navigate("/login");
  };

  return (
    <div className="navbar">
      <h2>Student Grievance Dashboard</h2>
      <div>
        <span style={{ marginRight: "15px" }}>
          Welcome, {student?.name}
        </span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
};

export default Navbar;