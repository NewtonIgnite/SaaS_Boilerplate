import React from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div>
      <Navbar />
      <div className="page">
        <h2>Dashboard</h2>
        <p>Welcome, {user?.name}</p>
        <table>
          <tbody>
            <tr>
              <th>Email</th>
              <td>{user?.email}</td>
            </tr>
            <tr>
              <th>Role</th>
              <td>{user?.role}</td>
            </tr>
            <tr>
              <th>Tenant ID</th>
              <td>{user?.tenantId || 'N/A'}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
