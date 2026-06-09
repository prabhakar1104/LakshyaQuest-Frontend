import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import toast from "react-hot-toast"; // Toast import kiya

const Register = () => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading("Creating account..."); // Loading popup

    try {
      const res = await api.post("/users/register", formData);
      setUser(res.data); // Agar register hone ke baad direct login karna hai
      toast.success("Registration Successful!", { id: loadingToast }); // Success popup
      navigate("/dashboard");
    } catch (error) {
      toast.error("Registration Failed: " + (error.response?.data?.message || error.message), { id: loadingToast }); // Error popup
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl mb-4 text-center font-bold">Register</h2>
        <input 
          type="text" 
          placeholder="Name" 
          className="w-full mb-3 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
          onChange={(e) => setFormData({...formData, name: e.target.value})} 
          required 
        />
        <input 
          type="email" 
          placeholder="Email" 
          className="w-full mb-3 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
          onChange={(e) => setFormData({...formData, email: e.target.value})} 
          required 
        />
        <input 
          type="password" 
          placeholder="Password" 
          className="w-full mb-4 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
          onChange={(e) => setFormData({...formData, password: e.target.value})} 
          required 
        />
        <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition">
          Register
        </button>
        <p className="mt-4 text-center text-sm">
          Pehle se account hai? <Link to="/login" className="text-green-500 hover:underline">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;