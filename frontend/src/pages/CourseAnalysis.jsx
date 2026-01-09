import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Target, Clock, Calendar, ArrowLeft, TrendingUp } from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

export default function CourseAnalysis() {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // 'all', 'weekly', 'monthly'

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch specific course details
                // Ideally we have an endpoint for this, or find from all courses. 
                // Let's assume we can fetch all courses and find it, or if we had a single course endpoint.
                // For efficiency/simplicity with current backend, let's fetch all courses.
                const coursesRes = await api.get('/courses');
                const foundCourse = coursesRes.data.find(c => c._id === courseId);
                setCourse(foundCourse);

                // Fetch all exams and filter
                const examsRes = await api.get('/exams');
                const courseExams = examsRes.data.filter(e => e.courseId?._id === courseId || e.courseId === courseId);
                setExams(courseExams);

                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchData();
    }, [courseId]);

    if (loading) return <Layout><div className="p-8">Yükleniyor...</div></Layout>;
    if (!course) return <Layout><div className="p-8">Ders bulunamadı.</div></Layout>;

    // Filter Logic
    const getFilteredExams = () => {
        if (filter === 'all') return exams;

        const now = new Date();
        let start, end;
        if (filter === 'weekly') {
            start = startOfWeek(now, { weekStartsOn: 1 });
            end = endOfWeek(now, { weekStartsOn: 1 });
        } else {
            start = startOfMonth(now);
            end = endOfMonth(now);
        }

        return exams.filter(exam =>
            isWithinInterval(new Date(exam.date), { start, end })
        );
    };

    const displayExams = getFilteredExams().reverse(); // Show oldest to newest for chart
    const reversedForList = [...displayExams].reverse(); // Newest first for list

    // Stats
    const totalExams = displayExams.length;
    const avgNet = totalExams > 0 ? (displayExams.reduce((acc, curr) => acc + curr.netScore, 0) / totalExams).toFixed(2) : 0;
    const maxNet = totalExams > 0 ? Math.max(...displayExams.map(e => e.netScore)).toFixed(2) : 0;

    // Chart Data
    const chartData = displayExams.map(exam => ({
        name: format(new Date(exam.date), 'dd/MM'),
        net: exam.netScore,
        fullDate: format(new Date(exam.date), 'dd MMMM yyyy')
    }));

    return (
        <Layout>
            {/* Header */}
            <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: course.color }}></span>
                        {course.name} Analizi
                    </h1>
                    <p className="page-subtitle">Bu derse ait performans detayların.</p>
                </div>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                {['all', 'weekly', 'monthly'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`nav-item ${filter === f ? 'active' : ''}`}
                        style={{
                            width: 'auto',
                            background: filter === f ? 'white' : 'transparent',
                            boxShadow: filter === f ? '0 4px 6px rgba(0,0,0,0.05)' : 'none',
                            textTransform: 'capitalize'
                        }}
                    >
                        {f === 'all' ? 'Tümü' : f === 'weekly' ? 'Bu Hafta' : 'Bu Ay'}
                    </button>
                ))}
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Toplam Deneme</div>
                    <div className="stat-value">{totalExams}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Ortalama Net</div>
                    <div className="stat-value">{avgNet}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">En Yüksek Net</div>
                    <div className="stat-value" style={{ color: '#22c55e' }}>{maxNet}</div>
                </div>
            </div>

            {/* Chart */}
            <div className="content-card mb-8" style={{ marginBottom: '2rem', height: '400px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--primary)' }}>
                    <TrendingUp size={20} />
                    <h3 style={{ fontWeight: 600 }}>Net Gelişim Grafiği</h3>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={course.color || '#7c3aed'} stopOpacity={0.8} />
                                <stop offset="95%" stopColor={course.color || '#7c3aed'} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            labelStyle={{ color: '#64748b' }}
                        />
                        <Area type="monotone" dataKey="net" stroke={course.color || '#7c3aed'} fillOpacity={1} fill="url(#colorNet)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Recent Exams List for this Course */}
            <div className="content-card">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.5rem' }}>Geçmiş Denemeler ({course.name})</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {reversedForList.length > 0 ? reversedForList.map(exam => (
                        <div
                            key={exam._id}
                            onClick={() => navigate(`/exams/${exam._id}`)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '1rem',
                                background: '#f8fafc',
                                borderRadius: '0.5rem',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
                            onMouseLeave={(e) => e.currentTarget.style.background = '#f8fafc'}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ background: 'white', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                                    <Calendar size={20} color={course.color || '#64748b'} />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 500, color: '#1e293b' }}>{format(new Date(exam.date), 'dd MMMM yyyy')}</div>
                                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{exam.duration} dk • {exam.questionCount} Soru</div>
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-main)' }}>{exam.netScore.toFixed(2)} Net</div>
                                <div style={{ fontSize: '0.8rem', color: exam.note ? 'var(--primary)' : '#94a3b8' }}>
                                    {exam.note ? 'Not girildi' : 'Not yok'}
                                </div>
                            </div>
                        </div>
                    )) : (
                        <p className="text-secondary">Bu filtreye uygun deneme bulunamadı.</p>
                    )}
                </div>
            </div>

        </Layout>
    );
}
