import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const statusLabels = {
    backlog: 'Backlog',
    generating: 'Generating…',
    draft_ready: 'Draft Ready',
};

export default function Dashboard() {
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetch('/topics')
            .then(res => res.json())
            .then(data => { setTopics(data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    const filtered = topics.filter(t => {
        if (filter === 'backlog') return t.status === 'backlog';
        if (filter === 'draft_ready') return t.status === 'draft_ready';
        if (filter === 'generating') return t.status === 'generating';
        return true;
    }).filter(t =>
        search === '' || t.title.toLowerCase().includes(search.toLowerCase())
    );

    // Count by status for the filter tabs
    const counts = {
        all: topics.length,
        backlog: topics.filter(t => t.status === 'backlog').length,
        draft_ready: topics.filter(t => t.status === 'draft_ready').length,
        generating: topics.filter(t => t.status === 'generating').length,
    };

    return (
        <div>
            {/* ── Top bar ────────────────────────────────── */}
            <div className="top-bar">
                <div className="welcome">
                    <h1>Content Dashboard</h1>
                    <p>Manage your blog topics and generate AI-powered drafts.</p>
                </div>
                <div className="top-bar-actions">
                    <div className="search-box">
                        <span className="search-icon">🔍</span>
                        <input
                            className="search-input"
                            placeholder="Search topics..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <Link to="/create" className="btn-primary">
                        + New Topic
                    </Link>
                </div>
            </div>

            {/* ── Topics Table ────────────────────────────── */}
            <div className="section-header">
                <div className="section-title">
                    Topics
                    <span className="section-count">{filtered.length}</span>
                </div>
                <div className="filter-tabs">
                    {[
                        { key: 'all', label: 'All' },
                        { key: 'backlog', label: 'Backlog' },
                        { key: 'draft_ready', label: 'Drafts' },
                    ].map(f => (
                        <button
                            key={f.key}
                            className={`filter-tab ${filter === f.key ? 'active' : ''}`}
                            onClick={() => setFilter(f.key)}
                        >
                            {f.label}
                            {counts[f.key] > 0 && (
                                <span className="filter-count">{counts[f.key]}</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            <div className="table-wrapper">
                {loading ? (
                    <div style={{ padding: '2rem' }}>
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', alignItems: 'center' }}>
                                <div className="skeleton" style={{ width: 36, height: 36, borderRadius: 8 }} />
                                <div style={{ flex: 1 }}>
                                    <div className="skeleton" style={{ height: 14, width: '55%', marginBottom: 6 }} />
                                    <div className="skeleton" style={{ height: 10, width: '35%' }} />
                                </div>
                                <div className="skeleton" style={{ width: 72, height: 24, borderRadius: 999 }} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        <table className="projects-table">
                            <thead>
                                <tr>
                                    <th>Topic</th>
                                    <th>Status</th>
                                    <th>Keywords</th>
                                    <th>Audience</th>
                                    <th style={{ width: 100 }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(topic => (
                                    <tr key={topic.id} onClick={() => navigate(`/topic/${topic.id}`)}>
                                        <td>
                                            <div className="project-name-cell">
                                                <div>
                                                    <div className="project-title">{topic.title}</div>
                                                    <div className="project-subtitle">{topic.description.slice(0, 80)}…</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`status-pill ${topic.status}`}>
                                                <span className="status-dot" />
                                                {statusLabels[topic.status]}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="keyword-cell">
                                                {topic.keywords.slice(0, 2).map(kw => (
                                                    <span key={kw} className="keyword-tag">{kw}</span>
                                                ))}
                                                {topic.keywords.length > 2 && (
                                                    <span className="keyword-more">+{topic.keywords.length - 2}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="audience-text">{topic.target_audience.split(',')[0]}</span>
                                        </td>
                                        <td>
                                            {topic.status === 'backlog' && (
                                                <button
                                                    className="btn-table-action"
                                                    onClick={e => { e.stopPropagation(); navigate(`/generate/${topic.id}`); }}
                                                >
                                                    Generate
                                                </button>
                                            )}
                                            {topic.status === 'draft_ready' && (
                                                <button
                                                    className="btn-table-action view"
                                                    onClick={e => { e.stopPropagation(); navigate(`/generate/${topic.id}`); }}
                                                >
                                                    View Draft
                                                </button>
                                            )}
                                            {topic.status === 'generating' && (
                                                <button
                                                    className="btn-table-action generating"
                                                    onClick={e => { e.stopPropagation(); navigate(`/generate/${topic.id}`); }}
                                                >
                                                    In Progress
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filtered.length === 0 && (
                            <div className="empty-state">
                                <div className="empty-icon">📭</div>
                                <div className="empty-title">No topics found</div>
                                <div className="empty-desc">
                                    {search
                                        ? `No results for "${search}". Try a different search term.`
                                        : 'No topics match this filter. Try "All" or create a new topic.'}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
