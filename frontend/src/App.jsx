import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import TopicDetail from './pages/TopicDetail';
import Generate from './pages/Generate';
import CreateTopic from './pages/CreateTopic';

function App() {
    const location = useLocation();
    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <div className="app-shell">
            {/* ── Sidebar ─────────────────────────────────── */}
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <span className="sidebar-brand-icon">✦</span>
                    <span className="sidebar-brand-text">Content AI</span>
                </div>

                <nav className="sidebar-nav">
                    <Link to="/" className={isActive('/')}>
                        <span className="sidebar-nav-icon">📊</span>
                        Dashboard
                    </Link>
                    <Link to="/create" className={isActive('/create')}>
                        <span className="sidebar-nav-icon">✏️</span>
                        New Topic
                    </Link>
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-info-card">
                        <div className="sidebar-info-label">Powered by</div>
                        <div className="sidebar-info-value">Google ADK + AG-UI</div>
                        <div className="sidebar-info-detail">Sequential Agent Pipeline</div>
                    </div>
                </div>
            </aside>

            {/* ── Main Content ──────────────────────────────── */}
            <main className="app-main">
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/create" element={<CreateTopic />} />
                    <Route path="/topic/:id" element={<TopicDetail />} />
                    <Route path="/generate/:id" element={<Generate />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
