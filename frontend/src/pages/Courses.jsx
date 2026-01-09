import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Trash2, Edit2, X, Check, MoreVertical } from 'lucide-react';
import Layout from '../components/Layout';

export default function Courses() {
    const [courses, setCourses] = useState([]);
    const [newCourseName, setNewCourseName] = useState('');
    const [loading, setLoading] = useState(true);

    // Edit States for Course
    const [editingCourseId, setEditingCourseId] = useState(null);
    const [editCourseName, setEditCourseName] = useState('');

    // Edit States for Topic
    const [editingTopicId, setEditingTopicId] = useState(null);
    const [editTopicName, setEditTopicName] = useState('');

    // Adding Topic State
    const [selectedCourseForAdd, setSelectedCourseForAdd] = useState(null);
    const [newTopicName, setNewTopicName] = useState('');

    useEffect(() => {
        fetchCourses();
    }, []);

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

    // --- Course Actions ---

    const handleAddCourse = async (e) => {
        e.preventDefault();
        if (!newCourseName.trim()) return;
        try {
            const res = await api.post('/courses', { name: newCourseName });
            setCourses([...courses, { ...res.data, topics: [] }]);
            setNewCourseName('');
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteCourse = async (id) => {
        if (!window.confirm("Bu dersi ve tüm konularını silmek istediğine emin misin?")) return;
        try {
            await api.delete(`/courses/${id}`);
            setCourses(courses.filter(c => c._id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const startEditingCourse = (course) => {
        setEditingCourseId(course._id);
        setEditCourseName(course.name);
    };

    const handleUpdateCourse = async (id) => {
        try {
            const res = await api.put(`/courses/${id}`, { name: editCourseName });
            setCourses(courses.map(c => c._id === id ? { ...c, name: res.data.name } : c));
            setEditingCourseId(null);
        } catch (err) {
            console.error(err);
        }
    };

    // --- Topic Actions ---

    const handleAddTopic = async (e) => {
        e.preventDefault();
        if (!newTopicName.trim() || !selectedCourseForAdd) return;
        try {
            const res = await api.post(`/courses/${selectedCourseForAdd._id}/topics`, { name: newTopicName });

            const updatedCourses = courses.map(course => {
                if (course._id === selectedCourseForAdd._id) {
                    return { ...course, topics: [...course.topics, res.data] };
                }
                return course;
            });

            setCourses(updatedCourses);
            setSelectedCourseForAdd({ ...selectedCourseForAdd, topics: [...selectedCourseForAdd.topics, res.data] });
            setNewTopicName('');
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteTopic = async (courseId, topicId) => {
        if (!window.confirm("Bu konuyu silmek istediğine emin misin?")) return;
        try {
            await api.delete(`/courses/${courseId}/topics/${topicId}`);

            const updatedCourses = courses.map(course => {
                if (course._id === courseId) {
                    return { ...course, topics: course.topics.filter(t => t._id !== topicId) };
                }
                return course;
            });
            setCourses(updatedCourses);
        } catch (err) {
            console.error(err);
        }
    };

    const startEditingTopic = (topic) => {
        setEditingTopicId(topic._id);
        setEditTopicName(topic.name);
    };

    const handleUpdateTopic = async (courseId, topicId) => {
        try {
            const res = await api.put(`/courses/${courseId}/topics/${topicId}`, { name: editTopicName });

            const updatedCourses = courses.map(course => {
                if (course._id === courseId) {
                    const updatedTopics = course.topics.map(t => t._id === topicId ? res.data : t);
                    return { ...course, topics: updatedTopics };
                }
                return course;
            });
            setCourses(updatedCourses);
            setEditingTopicId(null);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <Layout>
            <div className="page-header">
                <h1 className="page-title">Ders Yönetimi</h1>
                <p className="page-subtitle">Gelişiminizi takip etmek için ders ve konu ekleyin.</p>
            </div>

            {/* Add Course Form */}
            <div className="dash-form mb-8" style={{ marginBottom: '2rem' }}>
                <h3 className="text-lg font-semibold mb-4" style={{ marginBottom: '1rem' }}>Yeni Ders Ekle</h3>
                <form onSubmit={handleAddCourse} style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        type="text"
                        className="dash-input"
                        style={{ marginBottom: 0 }}
                        placeholder="Ders Adı (Örn: Matematik)"
                        value={newCourseName}
                        onChange={(e) => setNewCourseName(e.target.value)}
                    />
                    <button type="submit" className="submit-btn" style={{ width: 'auto', padding: '0 2rem' }}>
                        <Plus size={20} /> Ekle
                    </button>
                </form>
            </div>

            <div className="card-grid">
                {courses.map(course => (
                    <div key={course._id} className="content-card" style={{ position: 'relative' }}>

                        {/* Header: Course Name & Actions */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                            {editingCourseId === course._id ? (
                                <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                                    <input
                                        className="dash-input"
                                        style={{ marginBottom: 0, padding: '0.25rem 0.5rem' }}
                                        value={editCourseName}
                                        onChange={(e) => setEditCourseName(e.target.value)}
                                        autoFocus
                                    />
                                    <button onClick={() => handleUpdateCourse(course._id)} className="text-green-500 hover:text-green-700">
                                        <Check size={18} color="#22c55e" />
                                    </button>
                                    <button onClick={() => setEditingCourseId(null)} className="text-red-500 hover:text-red-700">
                                        <X size={18} color="#ef4444" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ background: course.color, width: '10px', height: '10px', borderRadius: '50%' }}></span>
                                        {course.name}
                                    </h3>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => startEditingCourse(course)} style={{ background: 'none', border: 'none', cursor: 'pointer' }} title="Dersi Düzenle">
                                            <Edit2 size={16} color="#64748b" />
                                        </button>
                                        <button onClick={() => handleDeleteCourse(course._id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }} title="Dersi Sil">
                                            <Trash2 size={16} color="#ef4444" />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Topics List */}
                        <div style={{ marginBottom: '1.5rem', flex: 1 }}>
                            <p className="text-secondary text-sm" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Konular:</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {course.topics && course.topics.length > 0 ? (
                                    course.topics.map(topic => (
                                        <div key={topic._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-color)', padding: '0.5rem', borderRadius: '0.5rem' }}>

                                            {editingTopicId === topic._id ? (
                                                <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                                                    <input
                                                        className="dash-input"
                                                        style={{ marginBottom: 0, padding: '0.25rem', fontSize: '0.85rem' }}
                                                        value={editTopicName}
                                                        onChange={(e) => setEditTopicName(e.target.value)}
                                                        autoFocus
                                                    />
                                                    <button onClick={() => handleUpdateTopic(course._id, topic._id)}>
                                                        <Check size={14} color="#22c55e" />
                                                    </button>
                                                    <button onClick={() => setEditingTopicId(null)}>
                                                        <X size={14} color="#ef4444" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <>
                                                    <span style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{topic.name}</span>
                                                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                                                        <button onClick={() => startEditingTopic(topic)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}>
                                                            <Edit2 size={12} color="#94a3b8" />
                                                        </button>
                                                        <button onClick={() => handleDeleteTopic(course._id, topic._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}>
                                                            <X size={12} color="#ef4444" />
                                                        </button>
                                                    </div>
                                                </>
                                            )}

                                        </div>
                                    ))
                                ) : (
                                    <span className="text-sm text-gray-400" style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Henüz konu yok</span>
                                )}
                            </div>
                        </div>

                        {/* Add Topic Buttom (Or Form if Open) */}
                        {selectedCourseForAdd && selectedCourseForAdd._id === course._id ? (
                            <form onSubmit={handleAddTopic} style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <input
                                        type="text"
                                        className="dash-input"
                                        style={{ marginBottom: 0, padding: '0.5rem', fontSize: '0.9rem' }}
                                        placeholder="Yeni Konu Adı"
                                        autoFocus
                                        value={newTopicName}
                                        onChange={(e) => setNewTopicName(e.target.value)}
                                    />
                                    <button type="button" onClick={() => setSelectedCourseForAdd(null)} className="submit-btn" style={{ background: '#ef4444', width: 'auto', padding: '0 0.8rem' }}>
                                        <X size={16} />
                                    </button>
                                </div>
                                <button type="submit" className="submit-btn" style={{ width: '100%', padding: '0.5rem', fontSize: '0.9rem' }}>
                                    Ekle
                                </button>
                            </form>
                        ) : (
                            <button
                                className="social-btn"
                                style={{ fontSize: '0.85rem', padding: '0.5rem', marginTop: 'auto' }}
                                onClick={() => setSelectedCourseForAdd(course)}
                            >
                                <Plus size={16} /> Konu Ekle
                            </button>
                        )}

                    </div>
                ))}
            </div>
        </Layout>
    );
}
