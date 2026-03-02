import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function CreateTopic() {
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        title: '',
        description: '',
        keywords: '',
        target_audience: '',
        tone: '',
    });

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.description.trim()) return;

        setSubmitting(true);

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            keywords: form.keywords
                .split(',')
                .map(k => k.trim())
                .filter(Boolean),
            target_audience: form.target_audience.trim() || 'General audience',
            tone: form.tone.trim() || 'Professional, informative',
        };

        try {
            const res = await fetch('/topics', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error('Failed to create topic');

            const topic = await res.json();
            navigate(`/topic/${topic.id}`);
        } catch (err) {
            alert('Failed to create topic: ' + err.message);
            setSubmitting(false);
        }
    };

    return (
        <div>
            <Link to="/" className="back-link">← Back to Dashboard</Link>

            <div className="page-header">
                <h1>Create a Custom Topic</h1>
                <p>Define your blog topic and let the AI agent pipeline generate a comprehensive draft.</p>
            </div>

            <form onSubmit={handleSubmit} className="create-form">
                <div className="glass-card" style={{ padding: '2rem' }}>
                    {/* Title */}
                    <div className="form-group">
                        <label className="form-label" htmlFor="title">
                            Topic Title <span className="form-required">*</span>
                        </label>
                        <input
                            id="title"
                            name="title"
                            type="text"
                            className="form-input"
                            placeholder="e.g. The Future of Serverless Computing"
                            value={form.title}
                            onChange={handleChange}
                            required
                            autoFocus
                        />
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label className="form-label" htmlFor="description">
                            Description <span className="form-required">*</span>
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            className="form-input form-textarea"
                            placeholder="Describe what the blog post should cover, key angles, and any specific points to address…"
                            value={form.description}
                            onChange={handleChange}
                            rows={4}
                            required
                        />
                    </div>

                    {/* Keywords */}
                    <div className="form-group">
                        <label className="form-label" htmlFor="keywords">
                            Keywords
                            <span className="form-hint">Comma-separated</span>
                        </label>
                        <input
                            id="keywords"
                            name="keywords"
                            type="text"
                            className="form-input"
                            placeholder="e.g. serverless, cloud functions, AWS Lambda, edge computing"
                            value={form.keywords}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Two-column row */}
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label" htmlFor="target_audience">
                                Target Audience
                            </label>
                            <input
                                id="target_audience"
                                name="target_audience"
                                type="text"
                                className="form-input"
                                placeholder="e.g. Backend Engineers, CTOs"
                                value={form.target_audience}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="tone">
                                Tone
                            </label>
                            <input
                                id="tone"
                                name="tone"
                                type="text"
                                className="form-input"
                                placeholder="e.g. Technical, engaging, forward-looking"
                                value={form.tone}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="form-actions">
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={submitting || !form.title.trim() || !form.description.trim()}
                        >
                            {submitting ? (
                                <>
                                    <span className="typing-indicator" style={{ gap: 3 }}>
                                        <span /><span /><span />
                                    </span>
                                    Creating…
                                </>
                            ) : (
                                <>✦ Create Topic</>
                            )}
                        </button>
                        <Link to="/" className="btn-secondary">Cancel</Link>
                    </div>
                </div>
            </form>
        </div>
    );
}
