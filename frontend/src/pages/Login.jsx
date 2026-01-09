import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { User, Lock, Loader2, Sparkles, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const GoogleIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M23.52 12.29C23.52 11.43 23.4414 10.69 23.3 10H12V14.51H18.47C18.18 15.99 17.25 17.21 15.9 18.1L19.79 21.09C22.04 18.99 23.52 15.92 23.52 12.29Z" fill="#4285F4" />
        <path d="M12 24C15.24 24 17.9657 22.935 19.8 21.09L15.9 18.1C14.8029 18.825 13.485 19.2375 12 19.2375C8.85 19.2375 6.18 17.1375 5.2275 14.2875L1.245 17.355C3.15 21.1575 7.2225 24 12 24Z" fill="#34A853" />
        <path d="M5.2275 14.2875C4.98 13.5625 4.845 12.7875 4.845 12C4.845 11.2125 4.98 10.4375 5.2275 9.7125L1.245 6.645C0.45 8.235 0 10.0575 0 12C0 13.9425 0.45 15.765 1.245 17.355L5.2275 14.2875Z" fill="#FBBC05" />
        <path d="M12 4.7625C13.7625 4.7625 15.345 5.3775 16.59 6.555L20.0175 3.165C17.955 1.23 15.2325 0 12 0C7.2225 0 3.15 2.8425 1.245 6.645L5.2275 9.7125C6.18 6.8625 8.85 4.7625 12 4.7625Z" fill="#EA4335" />
    </svg>
);

const FacebookIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 12.073C24 5.405 18.627 0 12 0C5.373 0 0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 23.999V15.561H7.078V12.073H10.125V9.413C10.125 6.386 11.916 4.716 14.657 4.716C15.97 4.716 17.344 4.95 17.344 4.95V7.919H15.83C14.339 7.919 13.875 8.845 13.875 9.795V12.073H17.203L16.67 15.561H13.875V23.999C19.612 23.094 24 18.101 24 12.073Z" />
    </svg>
);

export default function Login() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/auth/login', formData);
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data));
            navigate('/dashboard');
            window.location.reload();
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials');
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
                        <h1 className="auth-title">Giriş Yap</h1>
                        <p className="auth-subtitle">Tekrar hoşgeldiniz! Lütfen bilgilerinizi girin.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        {error && (
                            <div style={{ color: 'var(--primary)', fontSize: '0.9rem', textAlign: 'center', background: 'rgba(124, 58, 237, 0.1)', padding: '0.5rem', borderRadius: '0.5rem' }}>
                                {error}
                            </div>
                        )}

                        <div className="input-group">
                            <User size={18} className="input-icon" />
                            <input
                                type="email"
                                placeholder="Kullanıcı Adı / Email"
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
                            {loading ? <Loader2 className="animate-spin inline" /> : 'Giriş Yap'}
                        </button>

                        <div className="divider">veya</div>

                        <div className="social-login">
                            <button type="button" className="social-btn">
                                <GoogleIcon />
                                Google ile Giriş
                            </button>
                            <button type="button" className="social-btn">
                                <FacebookIcon />
                                Facebook ile Giriş
                            </button>
                        </div>

                        <div className="auth-footer">
                            Hesabınız yok mu? <Link to="/register" className="auth-link">Kayıt Ol</Link>
                        </div>
                    </form>
                </div>

                {/* Right Side: Image/Decoration */}
                <div className="image-section">
                    <div className="image-card">
                        {/* Using a placeholder image of a professional woman with tablet/laptop */}
                        <img
                            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                            alt="Login Visual"
                            className="hero-image"
                            style={{ objectFit: 'cover' }}
                        />

                        {/* Decorative Floating Elements */}
                        <div className="floating-shape shape-1">
                            <Sparkles size={24} />
                        </div>
                        <div className="floating-shape shape-2">
                            <Zap size={20} />
                        </div>
                    </div>

                    {/* Background circles inside the right panel */}
                    <div className="decorative-circle" style={{ width: '300px', height: '300px', top: '-50px', right: '-50px', border: '2px solid rgba(255,255,255,0.1)' }}></div>
                    <div className="decorative-circle" style={{ width: '200px', height: '200px', bottom: '50px', left: '50px', background: 'rgba(255,255,255,0.03)' }}></div>
                </div>
            </motion.div>
        </div>
    );
}
