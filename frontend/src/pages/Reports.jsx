import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import Layout from '../components/Layout';
import api from '../api/axios';
import { FileText, Calendar, Filter, Download } from 'lucide-react';

export default function Reports() {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reportType, setReportType] = useState('weekly'); // 'weekly' or 'monthly'

    useEffect(() => {
        const fetchExams = async () => {
            try {
                const res = await api.get('/exams');
                setExams(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchExams();
    }, []);

    // Helper to filter exams based on time range
    const getFilteredExams = () => {
        const now = new Date();
        let start, end;

        if (reportType === 'weekly') {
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

    const filteredExams = getFilteredExams();

    // Group by Course for Bar Chart
    const coursePerformance = filteredExams.reduce((acc, exam) => {
        const courseName = exam.courseId?.name || 'Bilinmeyen';
        if (!acc[courseName]) {
            acc[courseName] = { name: courseName, totalNet: 0, count: 0, exams: [] };
        }
        acc[courseName].totalNet += exam.netScore;
        acc[courseName].count += 1;
        acc[courseName].exams.push(exam);
        return acc;
    }, {});

    const chartData = Object.values(coursePerformance).map(item => ({
        name: item.name,
        avgNet: (item.totalNet / item.count).toFixed(2),
        count: item.count
    }));

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Detaylı Raporlar</h1>
                <p className="page-subtitle">Haftalık ve aylık performans analizlerin.</p>
            </div>

            {/* Filter Buttons */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button
                    onClick={() => setReportType('weekly')}
                    className={`nav-item ${reportType === 'weekly' ? 'active' : ''}`}
                    style={{ width: 'auto', background: reportType === 'weekly' ? 'white' : 'transparent', boxShadow: reportType === 'weekly' ? '0 4px 6px rgba(0,0,0,0.05)' : 'none' }}
                >
                    <Calendar size={18} /> Bu Hafta
                </button>
                <button
                    onClick={() => setReportType('monthly')}
                    className={`nav-item ${reportType === 'monthly' ? 'active' : ''}`}
                    style={{ width: 'auto', background: reportType === 'monthly' ? 'white' : 'transparent', boxShadow: reportType === 'monthly' ? '0 4px 6px rgba(0,0,0,0.05)' : 'none' }}
                >
                    <Calendar size={18} /> Bu Ay
                </button>
            </div>

            {/* Content Grid */}
            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                    <div className="stat-label">Toplam {reportType === 'weekly' ? 'Haftalık' : 'Aylık'} Deneme</div>
                    <div className="stat-value">{filteredExams.length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Ortalama Net</div>
                    <div className="stat-value">
                        {filteredExams.length > 0
                            ? (filteredExams.reduce((acc, curr) => acc + curr.netScore, 0) / filteredExams.length).toFixed(2)
                            : '0.00'}
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                <div className="content-card" style={{ flex: 2, minWidth: '400px', height: '400px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.5rem' }}>Ders Bazlı Ortalama Netler</h3>
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                                <Bar dataKey="avgNet" name="Ortalama Net" fill="#7c3aed" radius={[4, 4, 0, 0]} barSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                            Veri yok.
                        </div>
                    )}
                </div>
            </div>

            {/* Detailed List */}
            <div className="content-card">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.5rem' }}>Ders Detayları</h3>
                <div className="card-grid">
                    {Object.values(coursePerformance).map((cp, idx) => (
                        <div key={idx} style={{ padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }}>
                            <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>{cp.name}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Toplam Deneme:</span>
                                <span>{cp.count}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>Ort. Net:</span>
                                <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{(cp.totalNet / cp.count).toFixed(2)}</span>
                            </div>
                        </div>
                    ))}
                    {Object.keys(coursePerformance).length === 0 && <p className="text-secondary">Bu tarih aralığında veri bulunamadı.</p>}
                </div>
            </div>

        </Layout>
    );
}
