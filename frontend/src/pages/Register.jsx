import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { User, Lock, Mail, Loader2, Star, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Register() {
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await api.post('/auth/register', formData);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <div className="blob blob-1"></div>
            <div className="blob blob-2"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="auth-wrapper"
            >
                {/* Left Side: Form */}
                <div className="form-section">
                    <div className="auth-header">
                        <h1 className="auth-title">Kayıt Ol</h1>
                        <p className="auth-subtitle">Başlamak için hesabınızı oluşturun.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        {error && (
                            <div style={{ color: 'red', fontSize: '0.9rem', textAlign: 'center' }}>
                                {error}
                            </div>
                        )}

                        <div className="input-group">
                            <User size={18} className="input-icon" />
                            <input
                                type="text"
                                placeholder="Kullanıcı Adı"
                                className="form-input"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <Mail size={18} className="input-icon" />
                            <input
                                type="email"
                                placeholder="E-posta Adresi"
                                className="form-input"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <Lock size={18} className="input-icon" />
                            <input
                                type="password"
                                placeholder="Şifre"
                                className="form-input"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>

                        <button type="submit" className="submit-btn" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin inline" /> : 'Hesap Oluştur'}
                        </button>

                        <div className="auth-footer">
                            Zaten hesabınız var mı? <Link to="/" className="auth-link">Giriş Yap</Link>
                        </div>
                    </form>
                </div>

                {/* Right Side: Image/Decoration */}
                <div className="image-section" style={{ background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)' }}>
                    <div className="image-card">
                        <img
                            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                            alt="Register Visual"
                            className="hero-image"
                            style={{ objectFit: 'cover' }}
                        />

                        {/* Decorative Floating Elements */}
                        <div className="floating-shape shape-1" style={{ top: '15%', left: '10%' }}>
                            <Star size={24} color="#fcd34d" />
                        </div>
                        <div className="floating-shape shape-2" style={{ bottom: '20%', right: '10%' }}>
                            <Shield size={20} color="#ec4899" />
                        </div>
                    </div>
                    {/* Background circles inside the right panel */}
                    <div className="decorative-circle" style={{ width: '300px', height: '300px', top: '-50px', right: '-50px', border: '2px solid rgba(255,255,255,0.1)' }}></div>
                </div>
            </motion.div>
        </div>
    );
}
