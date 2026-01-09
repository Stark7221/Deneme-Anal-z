import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { Target, BookOpen, ArrowRight, Plus } from 'lucide-react';

export default function Home() {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [exams, setExams] = useState([]); // Fetch exams to show mini-stats on cards
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Courses
                const coursesRes = await api.get('/courses');
                setCourses(coursesRes.data);

                // Fetch Exams (to calculate stats per course)
                const examsRes = await api.get('/exams');
                setExams(examsRes.data);

                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Helper to get stats for a course
    const getCourseStats = (courseId) => {
        const courseExams = exams.filter(e => e.courseId?._id === courseId || e.courseId === courseId);
        const count = courseExams.length;
        const avg = count > 0
            ? (courseExams.reduce((acc, curr) => acc + curr.netScore, 0) / count).toFixed(2)
            : '0.00';
        const lastExam = count > 0 ? courseExams[courseExams.length - 1] : null;

        return { count, avg, lastNet: lastExam ? lastExam.netScore.toFixed(2) : '-' };
    };

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Panelin, {user?.username}</h1>
                <p className="page-subtitle">Derslerini seç ve detaylı analizlerini incele.</p>
            </div>

            {/* Course Grid */}
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BookOpen size={24} color="var(--primary)" />
                Derslerin
            </h3>

            {courses.length > 0 ? (
                <div className="card-grid">
                    {courses.map(course => {
                        const stats = getCourseStats(course._id);
                        return (
                            <div
                                key={course._id}
                                className="content-card"
                                onClick={() => navigate(`/analysis/${course._id}`)}
                                style={{
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    borderLeft: `5px solid ${course.color || 'var(--primary)'}`
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-5px)';
                                    e.currentTarget.style.boxShadow = '0 10px 20px -5px rgba(0,0,0,0.1)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'none';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                                    <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-main)' }}>{course.name}</h3>
                                    <div style={{ background: '#f1f5f9', padding: '0.5rem', borderRadius: '50%' }}>
                                        <ArrowRight size={20} color="var(--text-secondary)" />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Ortalama Net</div>
                                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{stats.avg}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Toplam Deneme</div>
                                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)' }}>{stats.count}</div>
                                    </div>
                                </div>

                                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    Son Net: <span style={{ fontWeight: 600, color: '#334155' }}>{stats.lastNet}</span>
                                </div>
                            </div>
                        );
                    })}

                    {/* Add New Course Button/Card */}
                    <div
                        className="content-card"
                        onClick={() => navigate('/courses')}
                        style={{
                            cursor: 'pointer',
                            border: '2px dashed #cbd5e1',
                            background: 'transparent',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: '200px',
                            color: '#cbd5e1'
                        }}
                    >
                        <Plus size={48} />
                        <span style={{ fontWeight: 600, marginTop: '1rem' }}>Yeni Ders Ekle</span>
                    </div>
                </div>
            ) : (
                <div style={{ textAlign: 'center', padding: '4rem', background: 'white', borderRadius: '1rem', border: '1px solid #e2e8f0' }}>
                    <BookOpen size={48} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.5rem' }}>Henüz hiç dersin yok.</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Analize başlamak için önce derslerini ekle.</p>
                    <button
                        onClick={() => navigate('/courses')}
                        className="submit-btn"
                        style={{ width: 'auto', padding: '0 2rem' }}
                    >
                        Ders Ekle
                    </button>
                </div>
            )}
        </Layout>
    );
}
