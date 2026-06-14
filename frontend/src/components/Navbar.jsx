import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/dashboard" style={{ color: '#fff', fontWeight: 'bold', textDecoration: 'none' }}>
        SaaS Boilerplate
      </Link>
      <div>
        {user?.role === 'ADMIN' && <Link to="/admin">Admin Panel</Link>}
        <button onClick={handleLogout}>Logout ({user?.role})</button>
      </div>
    </nav>
  );
};

export default Navbar;
