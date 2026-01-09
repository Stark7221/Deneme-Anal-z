import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { ArrowLeft, Clock, Calendar, XCircle, AlertCircle, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export default function ExamDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExam = async () => {
            try {
                const res = await api.get(`/exams/${id}`);
                setExam(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchExam();
    }, [id]);

    if (loading) return <Layout><div className="p-8">Loading...</div></Layout>;
    if (!exam) return <Layout><div className="p-8">Exam not found</div></Layout>;

    const pieData = [
        { name: 'Doğru', value: exam.correctCount, color: '#22c55e' },
        { name: 'Yanlış', value: exam.incorrectCount, color: '#ef4444' },
        { name: 'Boş', value: exam.questionCount - (exam.correctCount + exam.incorrectCount), color: '#cbd5e1' },
    ];

    return (
        <Layout>
            <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="page-title">{exam.courseId?.name} Sınav Analizi</h1>
                    <p className="page-subtitle">
                        <Calendar size={14} style={{ display: 'inline' }} /> {format(new Date(exam.date), 'dd MMMM yyyy')} •
                        <Clock size={14} style={{ display: 'inline', marginLeft: '8px' }} /> {exam.duration} dk
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>

                {/* Score Card */}
                <div style={{ flex: 1, minWidth: '300px' }}>
                    <div className="content-card" style={{ textAlign: 'center', marginBottom: '1.5rem', background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)', color: 'white' }}>
                        <div style={{ opacity: 0.9, marginBottom: '0.5rem' }}>Net Puan</div>
                        <div style={{ fontSize: '4rem', fontWeight: 800 }}>{exam.netScore.toFixed(2)}</div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '1rem' }}>
                            <div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{exam.correctCount}</div>
                                <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Doğru</div>
                            </div>
                            <div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{exam.incorrectCount}</div>
                                <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Yanlış</div>
                            </div>
                        </div>
                    </div>

                    <div className="content-card" style={{ height: '300px' }}>
                        <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Soru Dağılımı</h3>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Detailed Topics */}
                <div style={{ flex: 1, minWidth: '300px' }}>
                    <div className="content-card mb-4" style={{ marginBottom: '1.5rem', borderLeft: '4px solid #ef4444' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#dc2626' }}>
                            <XCircle size={20} />
                            <h3 style={{ fontWeight: 600 }}>İncelenecek Konular (Hatalar)</h3>
                        </div>
                        {exam.wrongTopicIds && exam.wrongTopicIds.length > 0 ? (
                            <div className="tag-container">
                                {exam.wrongTopicIds.map(topic => (
                                    <span key={topic._id || topic} className="tag" style={{ background: '#fef2f2', color: '#dc2626' }}>
                                        {topic.name || 'Konu'}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">Hatalı konu işaretlenmedi. Harika iş!</p>
                        )}
                    </div>

                    <div className="content-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#d97706' }}>
                            <AlertCircle size={20} />
                            <h3 style={{ fontWeight: 600 }}>Atlanan Konular (Boşlar)</h3>
                        </div>
                        {exam.emptyTopicIds && exam.emptyTopicIds.length > 0 ? (
                            <div className="tag-container">
                                {exam.emptyTopicIds.map(topic => (
                                    <span key={topic._id || topic} className="tag" style={{ background: '#fffbeb', color: '#d97706' }}>
                                        {topic.name || 'Konu'}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">İşaretli boş konu yok.</p>
                        )}
                    </div>

                    {/* Smart Analysis Report */}
                    <div className="content-card" style={{ marginTop: '1.5rem', background: 'linear-gradient(to right, #fdfbf7, #ffffff)', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--primary)' }}>
                            <FileText size={20} />
                            <h3 style={{ fontWeight: 600 }}> Yapay Zeka Destekli Sınav Raporu</h3>
                        </div>

                        <div style={{ fontSize: '0.95rem', color: 'var(--text-main)', lineHeight: '1.7', marginBottom: '1rem' }}>
                            <p>
                                <strong>Genel Değerlendirme:</strong> Sevgili öğrencim, <strong>{exam.courseId?.name}</strong> sınavında <strong>{exam.netScore.toFixed(2)}</strong> nete ulaştın.
                                {exam.netScore > 40 ? " Harika bir performans, konulara hakimiyetin üst seviyede!" : exam.netScore > 20 ? " İyi bir yoldasın ancak potansiyelini tam yansıtmak için eksiklerini kapatman şart." : " Bu sınav seni üzmesin, doğru analizle netlerini hızla artırabiliriz."}
                            </p>

                            <p style={{ marginTop: '1rem' }}>
                                <strong>Hata Analizi:</strong>
                                {exam.wrongTopicIds && exam.wrongTopicIds.length > 0 ? (
                                    <>
                                        Özellikle <span style={{ color: '#dc2626', fontWeight: 600 }}>{exam.wrongTopicIds.map(t => t.name).join(', ')}</span> konularında hataların öne çıkıyor.
                                        Bu konulara ait özetleri tekrar gözden geçirmeli ve her biri için en az 2 test çözmelisin.
                                    </>
                                ) : (
                                    " Belirgin bir konu eksiği tespit edilmedi (veya işaretlenmedi). Dikkatsizlik hatalarını azaltmak için sınav anında odaklanmanı artıracak egzersizler yapabilirsin."
                                )}
                            </p>

                            {exam.emptyTopicIds && exam.emptyTopicIds.length > 0 && (
                                <p style={{ marginTop: '0.5rem' }}>
                                    <strong>Boş Bırakılanlar:</strong> <span style={{ color: '#d97706', fontWeight: 600 }}>{exam.emptyTopicIds.map(t => t.name).join(', ')}</span> konularında boşların var. Bu konuları henüz bitirmediysen çalışma programına ekle.
                                </p>
                            )}
                        </div>

                        {exam.note && (
                            <div style={{ background: 'var(--input-bg)', padding: '1.2rem', borderRadius: '0.5rem', borderLeft: '4px solid var(--primary)', marginTop: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--primary)', extract: 'bold', fontSize: '0.9rem' }}>
                                    <FileText size={16} />
                                    <span>SENİN NOTUN VE TESPİTİN:</span>
                                </div>
                                <p style={{ fontStyle: 'italic', color: '#334155', marginBottom: '1rem' }}>"{exam.note}"</p>
                                <p style={{ fontSize: '0.9rem', color: '#475569', borderTop: '1px solid #e2e8f0', paddingTop: '0.5rem' }}>
                                    <strong>Yapay Zeka Önerisi:</strong> Sınav notunda belirttiğin bu durum kritik.
                                    Yukarıdaki konu analizine ek olarak, notunda bahsettiğin <span style={{ textDecoration: 'underline' }}>özel eksiklerine</span> öncelik vermelisin.
                                    Kendi tespitin, en doğru yol göstericidir. Bu notu bir sonraki sınav öncesinde mutlaka tekrar oku!
                                </p>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </Layout>
    );
}
