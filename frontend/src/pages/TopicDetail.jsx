import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

export default function TopicDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [topic, setTopic] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/topics/${id}`)
            .then(res => res.json())
            .then(data => { setTopic(data); setLoading(false); })
            .catch(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <div>
                <div className="skeleton" style={{ height: 28, width: 120, marginBottom: 16 }} />
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <div className="skeleton" style={{ height: 32, width: '60%', marginBottom: 12 }} />
                    <div className="skeleton" style={{ height: 80, marginBottom: 16 }} />
                    <div className="skeleton" style={{ height: 40, width: 180 }} />
                </div>
            </div>
        );
    }

    if (!topic) {
        return <div className="page-header"><h1>Topic not found</h1></div>;
    }

    return (
        <div>
            <Link to="/" className="back-link">← Back to Dashboard</Link>

            <div className="detail-layout">
                {/* ── Main content ───────────────────────────── */}
                <div className="glass-card detail-main">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                        <span className={`status-badge ${topic.status}`}>
                            {topic.status === 'draft_ready' ? 'Draft Ready' : topic.status === 'generating' ? 'Generating…' : 'Backlog'}
                        </span>
                    </div>
                    <h2 className="detail-title">{topic.title}</h2>
                    <p className="detail-desc">{topic.description}</p>

                    <div style={{ marginTop: '1.75rem', display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
                        {topic.status === 'backlog' && (
                            <button className="btn-primary" onClick={() => navigate(`/generate/${topic.id}`)}>
                                ✦ Generate Draft
                            </button>
                        )}
                        {topic.status === 'generating' && (
                            <button className="btn-primary" onClick={() => navigate(`/generate/${topic.id}`)}>
                                ◎ View Progress
                            </button>
                        )}
                        {topic.status === 'draft_ready' && (
                            <>
                                <button className="btn-primary" onClick={() => navigate(`/generate/${topic.id}`)}>
                                    📄 View Draft
                                </button>
                                <button className="btn-secondary" onClick={() => {
                                    fetch(`/topics/${topic.id}/status`, {
                                        method: 'PUT',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ status: 'backlog' }),
                                    }).then(() => setTopic({ ...topic, status: 'backlog', draft_content: null }));
                                }}>
                                    ↻ Regenerate
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* ── Sidebar ────────────────────────────────── */}
                <div className="glass-card detail-sidebar">
                    <div className="detail-meta">
                        <div>
                            <div className="detail-meta-label">Keywords</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.35rem' }}>
                                {topic.keywords.map(kw => (
                                    <span key={kw} className="keyword-tag">{kw}</span>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className="detail-meta-label">Target Audience</div>
                            <div className="detail-meta-value">{topic.target_audience}</div>
                        </div>
                        <div>
                            <div className="detail-meta-label">Tone</div>
                            <div className="detail-meta-value">{topic.tone}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
