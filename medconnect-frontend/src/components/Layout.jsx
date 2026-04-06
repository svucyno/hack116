import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Users, FileText, Upload, 
  User, LogOut, Menu, X 
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, hasRole, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavItems = () => {
    const items = [];
    
    if (hasRole('admin')) {
      items.push({ path: '/admin', label: 'Dashboard', icon: LayoutDashboard });
      items.push({ path: '/patients', label: 'Patients', icon: Users });
      items.push({ path: '/reports', label: 'Reports', icon: FileText });
    } else if (hasRole('doctor')) {
      items.push({ path: '/doctor', label: 'Dashboard', icon: LayoutDashboard });
      items.push({ path: '/patients', label: 'Patients', icon: Users });
      items.push({ path: '/reports', label: 'Reports', icon: FileText });
    } else if (hasRole('patient')) {
      items.push({ path: '/patient', label: 'Dashboard', icon: LayoutDashboard });
      items.push({ path: '/reports', label: 'My Reports', icon: FileText });
    } else if (hasRole('lab_technician')) {
      items.push({ path: '/lab', label: 'Dashboard', icon: LayoutDashboard });
      items.push({ path: '/upload-report', label: 'Upload Report', icon: Upload });
      items.push({ path: '/reports', label: 'Reports', icon: FileText });
    }
    
    return items;
  };

  const navItems = getNavItems();
  const currentPath = location.pathname;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 bg-white rounded-lg shadow-md"
        >
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b">
          <h1 className="text-2xl font-bold text-primary-600">MedConnect</h1>
          <p className="text-sm text-gray-500 mt-1">Healthcare Platform</p>
        </div>
        
        <nav className="p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                  isActive 
                    ? 'bg-primary-50 text-primary-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t">
          <div className="flex items-center gap-3 mb-4 px-4">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <User size={20} className="text-primary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name || user?.email}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 w-full text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="lg:ml-64 min-h-screen">
        <div className="p-6 pt-16 lg:pt-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;