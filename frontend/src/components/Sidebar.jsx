import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, BookOpen, PlusCircle, LogOut, BarChart2 } from 'lucide-react';

export default function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();
    const isActive = (path) => location.pathname === path;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
        window.location.reload();
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <h2 className="brand-logo">Exam<span style={{ color: 'var(--primary)' }}>Pro</span></h2>
            </div>

            <nav className="sidebar-nav">
                <Link to="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
                    <Home size={20} />
                    <span>Panel</span>
                </Link>
                <Link to="/courses" className={`nav-item ${isActive('/courses') ? 'active' : ''}`}>
                    <BookOpen size={20} />
                    <span>Derslerim</span>
                </Link>
                <Link to="/add-exam" className={`nav-item ${isActive('/add-exam') ? 'active' : ''}`}>
                    <PlusCircle size={20} />
                    <span>Deneme Ekle</span>
                </Link>
            </nav>

            <div className="sidebar-footer">
                <button onClick={handleLogout} className="nav-item logout-btn">
                    <LogOut size={20} />
                    <span>Çıkış Yap</span>
                </button>
            </div>
        </div>
    );
}
