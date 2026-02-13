import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthActions } from '../hooks/useAuth';
import { User, Role } from '../types';

const DEMO_USERS: Record<Role, User> = {
  EventCoordinator: {
    id: 'user1',
    name: 'John Coordinator',
    role: 'EventCoordinator',
    department: 'Student Affairs',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  HOD: {
    id: 'user2',
    name: 'Dr. Rajesh HOD',
    role: 'HOD',
    department: 'Computer Science',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  Dean: {
    id: 'user3',
    name: 'Dr. Priya Dean',
    role: 'Dean',
    department: 'Engineering',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  InstitutionalHead: {
    id: 'user4',
    name: 'Prof. Vikram Head',
    role: 'InstitutionalHead',
    department: 'Administration',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  AdminITC: {
    id: 'user5',
    name: 'Admin ITC',
    role: 'AdminITC',
    department: 'IT',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};

export function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<Role>('EventCoordinator');
  const navigate = useNavigate();
  const { login } = useAuthActions();

  const handleLogin = () => {
    const user = DEMO_USERS[selectedRole];
    login(user);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Glassmorphism Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">IERM</h1>
            <p className="text-white/80 text-sm">Institutional Event Resource Management</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white/90 mb-3">Select Your Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as Role)}
                className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
              >
                <option value="EventCoordinator" className="text-gray-900">
                  Event Coordinator
                </option>
                <option value="HOD" className="text-gray-900">
                  HOD
                </option>
                <option value="Dean" className="text-gray-900">
                  Dean
                </option>
                <option value="InstitutionalHead" className="text-gray-900">
                  Institutional Head
                </option>
                <option value="AdminITC" className="text-gray-900">
                  Admin ITC
                </option>
              </select>
            </div>

            <div className="bg-white/10 border border-white/20 rounded-lg p-4">
              <p className="text-white/80 text-sm">
                <span className="font-semibold">Role:</span> {selectedRole}
              </p>
              <p className="text-white/80 text-sm mt-2">
                <span className="font-semibold">User:</span> {DEMO_USERS[selectedRole].name}
              </p>
            </div>

            <button
              onClick={handleLogin}
              className="w-full px-6 py-3 bg-white text-purple-600 font-semibold rounded-lg hover:bg-gray-50 transition-all transform hover:scale-105 duration-200 shadow-lg"
            >
              Login
            </button>
          </div>

          {/* Demo Info */}
          <div className="mt-8 pt-8 border-t border-white/20">
            <p className="text-white/60 text-xs text-center">
              This is a demo system with pre-configured roles. Select a role and login to explore the workflow.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
