import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import { Save, AlertCircle } from 'lucide-react';

export default function AddExam() {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    // Form State
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [stats, setStats] = useState({
        duration: '',
        questionCount: '',
        correctCount: '',
        incorrectCount: '',
        note: ''
    });
    const [calculatedNet, setCalculatedNet] = useState(null);

    // Topic Selection
    const [currentTopics, setCurrentTopics] = useState([]);
    const [wrongTopics, setWrongTopics] = useState([]);
    const [emptyTopics, setEmptyTopics] = useState([]);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const res = await api.get('/courses');
                setCourses(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchCourses();
    }, []);

    useEffect(() => {
        if (selectedCourseId) {
            const course = courses.find(c => c._id === selectedCourseId);
            setCurrentTopics(course ? course.topics : []);
            setWrongTopics([]);
            setEmptyTopics([]);
        }
    }, [selectedCourseId, courses]);

    // Auto calculate net
    useEffect(() => {
        const correct = parseFloat(stats.correctCount) || 0;
        const incorrect = parseFloat(stats.incorrectCount) || 0;
        if (stats.correctCount !== '' || stats.incorrectCount !== '') {
            setCalculatedNet(correct - (incorrect / 4));
        }
    }, [stats.correctCount, stats.incorrectCount]);

    const handleStatsChange = (e) => {
        setStats({ ...stats, [e.target.name]: e.target.value });
    };

    const toggleTopic = (topicId, listType) => {
        if (listType === 'wrong') {
            setWrongTopics(prev =>
                prev.includes(topicId) ? prev.filter(id => id !== topicId) : [...prev, topicId]
            );
        } else {
            setEmptyTopics(prev =>
                prev.includes(topicId) ? prev.filter(id => id !== topicId) : [...prev, topicId]
            );
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/exams', {
                courseId: selectedCourseId,
                date: new Date(),
                duration: parseInt(stats.duration),
                questionCount: parseInt(stats.questionCount),
                correctCount: parseInt(stats.correctCount),
                incorrectCount: parseInt(stats.incorrectCount),
                wrongTopicIds: wrongTopics,
                emptyTopicIds: emptyTopics,
                note: stats.note
            });
            navigate(`/exams/${res.data._id}`);
        } catch (err) {
            console.error(err);
            alert("Failed to save exam result");
        }
    };

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Deneme Sonucu Gir</h1>
                <p className="page-subtitle">Detaylı sınav performansınızı girin.</p>
            </div>

            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                {/* Main Entry Form */}
                <form onSubmit={handleSubmit} className="dash-form" style={{ flex: 2 }}>

                    {/* Step 1: Course Selection */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label className="stat-label">Ders Seç</label>
                        <select
                            className="dash-input"
                            value={selectedCourseId}
                            onChange={(e) => setSelectedCourseId(e.target.value)}
                            required
                        >
                            <option value="">-- Bir Ders Seçin --</option>
                            {courses.map(course => (
                                <option key={course._id} value={course._id}>{course.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Step 2: Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                            <label className="stat-label">Süre (dk)</label>
                            <input
                                type="number" className="dash-input"
                                name="duration" value={stats.duration} onChange={handleStatsChange} required
                            />
                        </div>
                        <div>
                            <label className="stat-label">Toplam Soru</label>
                            <input
                                type="number" className="dash-input"
                                name="questionCount" value={stats.questionCount} onChange={handleStatsChange} required
                            />
                        </div>
                        <div>
                            <label className="stat-label">Doğru Sayısı</label>
                            <input
                                type="number" className="dash-input" style={{ borderColor: '#22c55e' }}
                                name="correctCount" value={stats.correctCount} onChange={handleStatsChange} required
                            />
                        </div>
                        <div>
                            <label className="stat-label">Yanlış Sayısı</label>
                            <input
                                type="number" className="dash-input" style={{ borderColor: '#ef4444' }}
                                name="incorrectCount" value={stats.incorrectCount} onChange={handleStatsChange} required
                            />
                        </div>
                    </div>

                    {/* Net Calculation Display */}
                    <div style={{
                        background: 'var(--bg-color)',
                        padding: '1rem',
                        borderRadius: '0.5rem',
                        marginBottom: '2rem',
                        textAlign: 'center',
                        border: '1px dashed var(--primary)'
                    }}>
                        <span className="stat-label">Hesaplanan Net</span>
                        <div className="stat-value" style={{ color: 'var(--primary)' }}>
                            {calculatedNet !== null ? calculatedNet.toFixed(2) : '-'}
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            (4 Yanlış = -1 Net)
                        </p>
                    </div>

                    {/* Step 3: Topics Map */}
                    {selectedCourseId && currentTopics.length > 0 && (
                        <div style={{ marginBottom: '2rem' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Konu Analizi</h3>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <p className="text-sm font-medium text-red-500 mb-2">Yanlış Yapılan Konular (Seçmek için tıkla)</p>
                                <div className="tag-container">
                                    {currentTopics.map(topic => (
                                        <span
                                            key={topic._id}
                                            className={`tag ${wrongTopics.includes(topic._id) ? 'selected' : ''}`}
                                            onClick={() => toggleTopic(topic._id, 'wrong')}
                                            style={{
                                                background: wrongTopics.includes(topic._id) ? '#ef4444' : 'var(--bg-color)',
                                                color: wrongTopics.includes(topic._id) ? 'white' : '#ef4444'
                                            }}
                                        >
                                            {topic.name}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <p className="text-sm font-medium text-orange-400 mb-2" style={{ color: '#f59e0b' }}>Boş Bırakılan Konular (Seçmek için tıkla)</p>
                                <div className="tag-container">
                                    {currentTopics.map(topic => (
                                        <span
                                            key={topic._id}
                                            className={`tag ${emptyTopics.includes(topic._id) ? 'selected' : ''}`}
                                            onClick={() => toggleTopic(topic._id, 'empty')}
                                            style={{
                                                background: emptyTopics.includes(topic._id) ? '#f59e0b' : 'var(--bg-color)',
                                                color: emptyTopics.includes(topic._id) ? 'white' : '#f59e0b'
                                            }}
                                        >
                                            {topic.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Note Section */}
                    <div style={{ marginBottom: '2rem' }}>
                        <label className="stat-label">Sınav Notu & Analiz</label>
                        <textarea
                            className="dash-input"
                            rows="4"
                            placeholder="Bu sınavda nasıl hissettin? Dikkatsizlik mi vardı, zaman mı yetmedi? Kendine notlar al..."
                            value={stats.note}
                            onChange={(e) => setStats({ ...stats, note: e.target.value })}
                        />
                    </div>

                    <button type="submit" className="submit-btn">
                        <Save size={20} /> Sonucu Kaydet ve Raporu Gör
                    </button>
                </form>

                {/* Info Panel */}
                <div style={{ flex: 1, minWidth: '300px' }}>
                    <div className="content-card" style={{ background: '#eff6ff', borderColor: '#bfdbfe' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', color: '#1d4ed8', marginBottom: '1rem' }}>
                            <AlertCircle size={24} />
                            <h3 style={{ fontWeight: 600 }}>Bu neden önemli?</h3>
                        </div>
                        <p style={{ fontSize: '0.9rem', color: '#1e3a8a', lineHeight: '1.6' }}>
                            Detaylı takip, zayıf noktalarınızı belirlemenizi sağlar.
                            Hata yaptığınız veya boş bıraktığınız konuları işaretleyerek,
                            sistem size çalışma seanslarınız için özel öneriler sunabilir.
                        </p>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
