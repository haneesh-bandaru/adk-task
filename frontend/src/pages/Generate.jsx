import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import MarkdownViewer from '../components/MarkdownViewer';
import { HttpAgent, randomUUID } from '@ag-ui/client';

const STEPS = [
    { key: 'SeoStrategist', label: 'SEO Strategy', desc: 'Identifying keywords & audience', icon: '🔍' },
    { key: 'ResearcherAgent', label: 'Deep Research', desc: 'Analyzing topic & gathering data', icon: '📚' },
    { key: 'HeadlineGenerator', label: 'Headlines', desc: 'Crafting compelling titles', icon: '✏️' },
    { key: 'QualityAuditAgent', label: 'Quality Audit', desc: 'Polishing & final review', icon: '✅' },
];

export default function Generate() {
    const { id } = useParams();
    const [topic, setTopic] = useState(null);
    const [thoughts, setThoughts] = useState([]);
    const [currentAgent, setCurrentAgent] = useState(null);
    const [completedSteps, setCompletedSteps] = useState(new Set());
    const [contentChunks, setContentChunks] = useState('');
    const [status, setStatus] = useState('idle');
    const [errorMsg, setErrorMsg] = useState('');
    const [agentOutputs, setAgentOutputs] = useState({});
    const [agentThinking, setAgentThinking] = useState({});
    const [expandedAgents, setExpandedAgents] = useState(new Set());
    const [showThinking, setShowThinking] = useState({});
    const timelineRef = useRef(null);
    const startedRef = useRef(false);
    const contentEndRef = useRef(null);

    // Fetch topic info
    useEffect(() => {
        fetch(`/topics/${id}`)
            .then(res => res.json())
            .then(data => {
                setTopic(data);
                if (data.status === 'draft_ready' && data.draft_content) {
                    setStatus('completed');
                    setContentChunks(data.draft_content);
                    setCompletedSteps(new Set(STEPS.map(s => s.key)));
                }
            })
            .catch(() => { });
    }, [id]);

    // Auto-scroll timeline
    useEffect(() => {
        if (timelineRef.current) {
            timelineRef.current.scrollTop = timelineRef.current.scrollHeight;
        }
    }, [thoughts]);

    // Auto-scroll content area
    useEffect(() => {
        if (contentEndRef.current) {
            contentEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }, [contentChunks, agentOutputs]);

    const addThought = useCallback((agent, text, type = 'normal') => {
        setThoughts(prev => [...prev, {
            id: Date.now() + Math.random(),
            agent,
            text,
            type,
            time: new Date().toLocaleTimeString(),
        }]);
    }, []);

    const toggleAgent = (key) => {
        setExpandedAgents(prev => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    const toggleThinking = (key) => {
        setShowThinking(prev => ({ ...prev, [key]: !prev[key] }));
    };

    // Start generation using AG-UI Client SDK
    const startGeneration = useCallback(async () => {
        if (startedRef.current) return;
        startedRef.current = true;

        setStatus('connecting');
        setThoughts([]);
        setContentChunks('');
        setCompletedSteps(new Set());
        setCurrentAgent(null);
        setErrorMsg('');
        setAgentOutputs({});
        setAgentThinking({});
        setExpandedAgents(new Set());
        setShowThinking({});

        addThought('System', 'Connecting to agent pipeline…', 'step');

        try {
            // Initialize HttpAgent pointing to our backend endpoint
            const agent = new HttpAgent({
                url: `/ag-ui/generate/${id}`,
                threadId: id, // Required by SDK
            });

            setStatus('running');
            addThought('System', 'Agent pipeline started. Streaming events…', 'step');

            // Define the subscriber to handle events
            const subscriber = {
                onStepStarted: (event) => {
                    const stepName = event.stepName;
                    setCurrentAgent(() => {
                        for (const s of STEPS) {
                            if (stepName?.includes('SEO') && s.key === 'SeoStrategist') return s.key;
                            if (stepName?.includes('research') && s.key === 'ResearcherAgent') return s.key;
                            if (stepName?.includes('headline') && s.key === 'HeadlineGenerator') return s.key;
                            if (stepName?.includes('Audit') && s.key === 'QualityAuditAgent') return s.key;
                        }
                        return null;
                    });
                    addThought('Agent', stepName, 'step');
                },

                onStepFinished: (event) => {
                    const stepName = event.stepName;
                    setCompletedSteps(prev => {
                        const next = new Set(prev);
                        for (const s of STEPS) {
                            if (stepName?.includes('SEO') && s.key === 'SeoStrategist') next.add(s.key);
                            if (stepName?.includes('research') && s.key === 'ResearcherAgent') next.add(s.key);
                            if (stepName?.includes('headline') && s.key === 'HeadlineGenerator') next.add(s.key);
                            if (stepName?.includes('Audit') && s.key === 'QualityAuditAgent') next.add(s.key);
                        }
                        return next;
                    });
                },

                onTextMessage: (message) => {
                    // Handled via onEvent for chunks
                },

                // Handle raw events to catch specific delta events
                onEvent: (event) => {
                    switch (event.type) {
                        case 'TEXT_MESSAGE_CONTENT':
                            if (event.delta) {
                                setContentChunks(prev => prev + event.delta);
                            }
                            break;

                        case 'RUN_STARTED':
                            addThought('System', `Run started (${event.runId?.slice(0, 12)}…)`, 'step');
                            break;

                        case 'RUN_FINISHED':
                            setStatus('completed');
                            setCompletedSteps(new Set(STEPS.map(s => s.key)));
                            setCurrentAgent(null);
                            addThought('System', '✓ Content generation complete!', 'step');
                            break;

                        case 'RUN_ERROR':
                            setStatus('error');
                            setErrorMsg(event.message || 'Unknown error');
                            addThought('System', `Error: ${event.message}`, 'error');
                            break;

                        case 'CUSTOM':
                            handleCustomEvent(event);
                            break;
                    }
                }
            };

            // Run the agent with the subscriber
            // Generate a runId as it's required
            const runId = randomUUID();
            await agent.runAgent({ runId }, subscriber);

        } catch (err) {
            setStatus('error');
            setErrorMsg(err.message || 'Connection failed');
            addThought('System', `Error: ${err.message}`, 'error');
            startedRef.current = false;
        }
    }, [id]);

    // Handle CUSTOM events (same logic as before)
    function handleCustomEvent(event) {
        switch (event.name) {
            case 'agent_thought':
                if (event.value) {
                    addThought(event.value.agent || 'Agent', event.value.thought, 'normal');
                }
                break;

            case 'agent_thinking':
                if (event.value?.agent && event.value.delta) {
                    const agent = event.value.agent;
                    setAgentThinking(prev => ({
                        ...prev,
                        [agent]: (prev[agent] || '') + event.value.delta,
                    }));
                    setShowThinking(prev => ({ ...prev, [agent]: true }));
                    setAgentThinking(prev => {
                        if (!prev[agent] || prev[agent].length <= event.value.delta.length + 5) {
                            addThought(agent, '💭 Thinking…', 'thinking');
                        }
                        return prev;
                    });
                }
                break;

            case 'agent_content_start':
                if (event.value?.agent) {
                    const agent = event.value.agent;
                    setAgentOutputs(prev => ({
                        ...prev,
                        [agent]: { label: event.value.label || agent, content: '', status: 'streaming' }
                    }));
                    setExpandedAgents(prev => new Set(prev).add(agent));
                }
                break;

            case 'agent_content_chunk':
                if (event.value?.agent && event.value.delta) {
                    setAgentOutputs(prev => {
                        const existing = prev[event.value.agent] || { label: event.value.agent, content: '', status: 'streaming' };
                        return {
                            ...prev,
                            [event.value.agent]: { ...existing, content: existing.content + event.value.delta }
                        };
                    });
                }
                break;

            case 'agent_content_end':
                if (event.value?.agent) {
                    setAgentOutputs(prev => {
                        const existing = prev[event.value.agent];
                        if (!existing) return prev;
                        return { ...prev, [event.value.agent]: { ...existing, status: 'done' } };
                    });
                    setExpandedAgents(prev => {
                        const next = new Set(prev);
                        next.delete(event.value.agent);
                        return next;
                    });
                }
                break;

            default:
                break;
        }
    }

    // Auto-start generation
    useEffect(() => {
        if (topic && (topic.status === 'backlog' || topic.status === 'generating') && status === 'idle') {
            startGeneration();
        }
    }, [topic, status, startGeneration]);

    function getStepState(stepKey) {
        if (completedSteps.has(stepKey)) return 'completed';
        if (currentAgent === stepKey) return 'active';
        return 'pending';
    }

    return (
        <div>
            <Link to={`/topic/${id}`} className="back-link">← Back to Topic</Link>

            {topic && (
                <div className="page-header" style={{ marginBottom: '1.25rem' }}>
                    <h1>{topic.title}</h1>
                    <p>
                        {status === 'running' || status === 'connecting'
                            ? 'Agent pipeline is running… Watch each agent think and stream its output live.'
                            : status === 'completed'
                                ? 'Draft generation complete! Review your content below.'
                                : status === 'error'
                                    ? 'An error occurred during generation.'
                                    : 'Preparing to generate…'}
                    </p>
                </div>
            )}

            <div className="generate-layout-3col">
                {/* ── Left: Progress Stepper ──────────────── */}
                <div className="glass-card progress-panel">
                    <div className="progress-title">Agent Pipeline</div>
                    <div className="stepper">
                        {STEPS.map((step, i) => {
                            const state = getStepState(step.key);
                            return (
                                <div key={step.key} className={`step-item ${state}`}>
                                    <div className="step-rail">
                                        <div className="step-dot" />
                                        {i < STEPS.length - 1 && <div className="step-line" />}
                                    </div>
                                    <div className="step-content">
                                        <div className="step-label">{step.label}</div>
                                        <div className="step-sublabel">{step.desc}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {(status === 'running' || status === 'connecting') && (
                        <div style={{ marginTop: '1.5rem', padding: '.75rem', borderRadius: '8px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
                            <div style={{ fontSize: '.75rem', fontWeight: 600, color: 'var(--accent-indigo, #6366f1)', marginBottom: '.25rem' }}>Processing</div>
                            <div className="typing-indicator"><span /><span /><span /></div>
                        </div>
                    )}
                </div>

                {/* ── Center: Per-Agent Streaming Cards ──── */}
                <div className="agent-cards-panel">
                    {STEPS.map(step => {
                        const output = agentOutputs[step.key];
                        const thinking = agentThinking[step.key];
                        const isExpanded = expandedAgents.has(step.key);
                        const hasContent = output && output.content;
                        const isStreaming = output?.status === 'streaming';
                        const isDone = output?.status === 'done';
                        const isThinking = thinking && !hasContent && currentAgent === step.key;
                        const thinkingVisible = showThinking[step.key];

                        return (
                            <div
                                key={step.key}
                                className={`agent-output-card ${isStreaming ? 'streaming' : ''} ${isDone ? 'done' : ''} ${!output && !thinking ? 'pending' : ''} ${isThinking ? 'thinking' : ''}`}
                            >
                                {/* Header */}
                                <div
                                    className="agent-card-header"
                                    onClick={() => (hasContent || thinking) && toggleAgent(step.key)}
                                    style={{ cursor: (hasContent || thinking) ? 'pointer' : 'default' }}
                                >
                                    <div className="agent-card-header-left">
                                        <span className="agent-card-icon">{step.icon}</span>
                                        <span className="agent-card-name">{step.label}</span>
                                        {isThinking && (
                                            <span className="agent-thinking-badge">
                                                <span className="thinking-brain">🧠</span>
                                                Thinking…
                                            </span>
                                        )}
                                        {isStreaming && !isThinking && (
                                            <span className="agent-streaming-badge">
                                                <span className="streaming-dot" />
                                                Streaming
                                            </span>
                                        )}
                                        {isDone && (
                                            <span className="agent-done-badge">✓ Done</span>
                                        )}
                                    </div>
                                    {(hasContent || thinking) && (
                                        <span className="agent-card-chevron" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>▾</span>
                                    )}
                                </div>

                                {/* Thinking section (collapsible) */}
                                {thinking && (
                                    <div className="agent-thinking-section">
                                        <div className="agent-thinking-toggle" onClick={(e) => { e.stopPropagation(); toggleThinking(step.key); }}>
                                            <span className="thinking-toggle-icon">{thinkingVisible ? '▾' : '▸'}</span>
                                            <span className="thinking-toggle-label">💭 Agent Reasoning</span>
                                            <span className="thinking-toggle-size">{thinking.length} chars</span>
                                        </div>
                                        {thinkingVisible && (
                                            <div className="agent-thinking-content">
                                                {thinking}
                                                {isThinking && <span className="streaming-cursor thinking-cursor" />}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Expanded content */}
                                {isExpanded && hasContent && (
                                    <div className="agent-card-content">
                                        <MarkdownViewer content={output.content} />
                                        {isStreaming && <span className="streaming-cursor" />}
                                    </div>
                                )}

                                {/* Collapsed preview */}
                                {!isExpanded && hasContent && (
                                    <div className="agent-card-preview" onClick={() => toggleAgent(step.key)}>
                                        {output.content.slice(0, 150).replace(/\n/g, ' ').replace(/#/g, '')}…
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {/* Unified live preview / final draft */}
                    {contentChunks && (
                        <div className="glass-card" style={{ marginTop: '1rem' }}>
                            <div style={{ padding: '1rem 1.25rem .5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div className="progress-title" style={{ margin: 0 }}>
                                    {status === 'completed' ? '📄 Final Draft' : '⚡ Live Preview'}
                                </div>
                                {status === 'completed' && <span className="status-badge draft_ready">Complete</span>}
                            </div>
                            <div className="live-preview">
                                <MarkdownViewer content={contentChunks} />
                                {(status === 'running' || status === 'connecting') && <span className="streaming-cursor" />}
                                <div ref={contentEndRef} />
                            </div>
                        </div>
                    )}

                    {/* Completion banner */}
                    {status === 'completed' && (
                        <div className="completion-banner">
                            <div className="completion-icon">✅</div>
                            <div className="completion-text">
                                <h3>Draft Ready</h3>
                                <p>All 4 agents have completed. Your blog post is ready for review.</p>
                            </div>
                        </div>
                    )}

                    {/* Error retry */}
                    {status === 'error' && (
                        <div className="completion-banner" style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.2)' }}>
                            <div className="completion-icon">⚠️</div>
                            <div className="completion-text">
                                <h3 style={{ color: '#ef4444' }}>Generation Failed</h3>
                                <p>{errorMsg}</p>
                            </div>
                            <button className="btn-secondary" style={{ marginLeft: 'auto' }} onClick={() => {
                                startedRef.current = false;
                                setStatus('idle');
                                startGeneration();
                            }}>Retry</button>
                        </div>
                    )}
                </div>

                {/* ── Right: Event Log / Thought Stream ───── */}
                <div className="glass-card stream-panel">
                    <div className="stream-header">
                        <div className="stream-title">Event Log</div>
                        {status === 'completed' && <span className="status-badge draft_ready">Complete</span>}
                        {status === 'error' && <span className="status-badge" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>Error</span>}
                    </div>

                    <div className="thought-timeline" ref={timelineRef}>
                        {thoughts.length === 0 && status === 'idle' && (
                            <div style={{ color: 'var(--text-muted)', fontSize: '.85rem', padding: '2rem 0', textAlign: 'center' }}>
                                Waiting for agent pipeline to start…
                            </div>
                        )}
                        {thoughts.map(thought => (
                            <div key={thought.id} className={`thought-bubble ${thought.type === 'step' ? 'step-event' : ''} ${thought.type === 'error' ? 'error-event' : ''} ${thought.type === 'thinking' ? 'thinking-event' : ''}`}>
                                <div className="thought-agent">{thought.agent}</div>
                                <div className="thought-text">{thought.text}</div>
                                <div className="thought-time">{thought.time}</div>
                            </div>
                        ))}
                        {(status === 'running' || status === 'connecting') && (
                            <div className="thought-bubble">
                                <div className="typing-indicator"><span /><span /><span /></div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
