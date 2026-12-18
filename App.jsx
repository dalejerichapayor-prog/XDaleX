import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, Atom, BrainCircuit, ChevronDown, CircleHelp, Command, Cpu, Database,
  FlaskConical, Globe2, Layers3, LockKeyhole, Menu, Network, Plus, RadioTower,
  Send, Settings2, ShieldCheck, Sparkles, Terminal, Workflow, Zap
} from 'lucide-react';

const agents = [
  { id: 'general', name: 'Core Intelligence', desc: 'General reasoning and synthesis', icon: BrainCircuit },
  { id: 'research', name: 'Research Analyst', desc: 'Evidence, hypotheses, and review', icon: FlaskConical },
  { id: 'systems', name: 'Systems Architect', desc: 'Architecture and engineering plans', icon: Workflow },
  { id: 'creative', name: 'Creative Lab', desc: 'Exploration and speculative concepts', icon: Sparkles },
  { id: 'safety', name: 'Safety Analyst', desc: 'Risk, oversight, and safeguards', icon: ShieldCheck }
];

const providers = [
  { id: 'openai', label: 'OpenAI' },
  { id: 'anthropic', label: 'Anthropic' },
  { id: 'gemini', label: 'Gemini' },
  { id: 'compatible', label: 'Compatible API' }
];

const initialMessage = {
  id: 'welcome', role: 'assistant',
  content: 'Welcome to XDaLeX. I’m your modular intelligence workspace. Choose an agent and model provider, then give me a problem to investigate, design, or solve.'
};

function readSaved() {
  try { return JSON.parse(localStorage.getItem('xdalex-conversations') || '[]'); }
  catch { return []; }
}

export default function App() {
  const [provider, setProvider] = useState('openai');
  const [agent, setAgent] = useState('general');
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [health, setHealth] = useState(null);
  const [saved, setSaved] = useState(readSaved);
  const [activeTab, setActiveTab] = useState('workspace');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetch('/api/health').then(r => r.json()).then(setHealth).catch(() => setHealth({ ok: false, providers: {} }));
  }, []);

  useEffect(() => {
    const next = [{ id: Date.now(), title: messages.find(m => m.role === 'user')?.content?.slice(0, 46) || 'New workspace', messages }];
    const others = saved.filter(s => s.id !== next[0].id).slice(0, 9);
    const all = [next[0], ...others];
    setSaved(all);
    localStorage.setItem('xdalex-conversations', JSON.stringify(all));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  const activeAgent = useMemo(() => agents.find(a => a.id === agent), [agent]);

  function newSession() {
    setMessages([initialMessage]);
    setNotice('New workspace started.');
  }

  async function sendMessage(event) {
    event?.preventDefault();
    const prompt = input.trim();
    if (!prompt || busy) return;
    const next = [...messages, { id: crypto.randomUUID(), role: 'user', content: prompt }];
    setMessages(next);
    setInput('');
    setBusy(true);
    setNotice('');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          provider, agent,
          messages: next.filter(m => m.role === 'user' || m.role === 'assistant').slice(-20).map(({ role, content }) => ({ role, content }))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Request failed');
      setMessages(current => [...current, { id: crypto.randomUUID(), role: 'assistant', content: data.reply }]);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell">
      <aside className={`sidebar ${mobileMenu ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Atom size={22}/></div>
          <div><div className="brand-name">XDaLeX</div><div className="brand-sub">INTELLIGENCE SYSTEMS</div></div>
        </div>
        <button className="new-btn" onClick={newSession}><Plus size={16}/> New workspace</button>
        <div className="nav-label">PLATFORM</div>
        <button className={`nav-item ${activeTab === 'workspace' ? 'active' : ''}`} onClick={() => setActiveTab('workspace')}><Command size={17}/> Intelligence workspace</button>
        <button className={`nav-item ${activeTab === 'architecture' ? 'active' : ''}`} onClick={() => setActiveTab('architecture')}><Network size={17}/> System architecture</button>
        <button className={`nav-item ${activeTab === 'evaluation' ? 'active' : ''}`} onClick={() => setActiveTab('evaluation')}><Activity size={17}/> Evaluation lab</button>
        <div className="nav-label agent-label">INTELLIGENCE AGENTS</div>
        {agents.map(a => <button key={a.id} className={`agent-nav ${agent === a.id ? 'selected' : ''}`} onClick={() => {setAgent(a.id); setActiveTab('workspace')}}><a.icon size={16}/><span>{a.name}</span></button>)}
        <div className="sidebar-bottom">
          <div className="secure-note"><LockKeyhole size={15}/><span>Provider keys stay server-side</span></div>
          <div className="user-chip"><div className="avatar">X</div><div><b>Local workspace</b><small>Personal instance</small></div><Settings2 size={16}/></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)}><Menu/></button>
          <div className="crumb">XDaLeX <span>/</span> {activeTab === 'workspace' ? 'Workspace' : activeTab === 'architecture' ? 'Architecture' : 'Evaluation'}</div>
          <div className="top-right">
            <span className="status"><i className={health?.ok ? 'dot online' : 'dot'}/>{health?.ok ? 'API connected' : 'API offline'}</span>
            <button className="icon-btn" title="System help"><CircleHelp size={18}/></button>
          </div>
        </header>

        {activeTab === 'workspace' && <section className="workspace">
          <div className="page-heading">
            <div><div className="eyebrow"><span className="pulse"/> MODULAR INTELLIGENCE ENVIRONMENT</div><h1>Think beyond<br/><em>the boundaries.</em></h1><p>One workspace. Multiple models. Specialized intelligence.</p></div>
            <div className="orbital"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orb-core"><Atom size={38}/></div><span className="orbit-node node-a"/><span className="orbit-node node-b"/><span className="orbit-node node-c"/></div>
          </div>
          <div className="workspace-grid">
            <section className="chat-panel">
              <div className="panel-head"><div><div className="panel-title">Intelligence console</div><div className="panel-sub">Interact with your selected reasoning agent</div></div><span className="live-tag"><i/> LIVE SESSION</span></div>
              <div className="chat-stream">
                {messages.map(m => <div className={`message ${m.role}`} key={m.id}><div className="message-avatar">{m.role === 'assistant' ? <Atom size={16}/> : 'D'}</div><div className="message-body"><div className="message-name">{m.role === 'assistant' ? 'XDaLeX' : 'YOU'} <span>{m.role === 'assistant' ? 'INTELLIGENCE' : 'USER INPUT'}</span></div><div className="message-text">{m.content}</div></div></div>)}
                {busy && <div className="message assistant"><div className="message-avatar"><Atom size={16}/></div><div className="message-body"><div className="message-name">XDaLeX <span>PROCESSING</span></div><div className="typing"><i/><i/><i/></div></div></div>}
                <div id="chat-end"/>
              </div>
              {notice && <div className="notice">{notice}</div>}
              <form className="composer" onSubmit={sendMessage}>
                <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => {if(e.key === 'Enter' && !e.shiftKey){e.preventDefault();sendMessage();}}} placeholder="Ask XDaLeX to analyze, design, or solve a problem…" rows="2"/>
                <div className="composer-foot"><span><kbd>↵</kbd> to send · <kbd>Shift + ↵</kbd> for new line</span><button className="send-btn" type="submit" disabled={busy || !input.trim()}><Send size={16}/> Send</button></div>
              </form>
            </section>

            <aside className="control-column">
              <div className="control-card">
                <div className="card-kicker"><Layers3 size={15}/> ACTIVE AGENT</div>
                <div className="agent-feature"><div className="agent-icon"><activeAgent.icon size={22}/></div><div><b>{activeAgent.name}</b><small>{activeAgent.desc}</small></div></div>
                <div className="field-label">SELECT AGENT</div>
                <div className="select-wrap"><select value={agent} onChange={e => setAgent(e.target.value)}>{agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select><ChevronDown size={15}/></div>
                <div className="field-label">MODEL PROVIDER</div>
                <div className="select-wrap"><select value={provider} onChange={e => setProvider(e.target.value)}>{providers.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}</select><ChevronDown size={15}/></div>
                <div className="provider-state"><span className={health?.providers?.[provider] ? 'configured' : ''}/>{health?.providers?.[provider] ? 'Provider configured' : 'Provider key not detected'}</div>
              </div>
              <div className="control-card capability-card">
                <div className="card-kicker"><Zap size={15}/> SYSTEM CAPABILITIES</div>
                <div className="capability"><Cpu/><div><b>Multi-model routing</b><small>Choose a connected provider</small></div></div>
                <div className="capability"><Database/><div><b>Conversation memory</b><small>Saved locally in this browser</small></div></div>
                <div className="capability"><ShieldCheck/><div><b>Human oversight</b><small>No external actions are executed</small></div></div>
              </div>
            </aside>
          </div>
          <div className="footnote">XDaLeX STARTER · MODEL OUTPUTS REQUIRE HUMAN REVIEW · NOT AN AUTONOMOUS SYSTEM</div>
        </section>}

        {activeTab === 'architecture' && <section className="content-page">
          <div className="eyebrow"><span className="pulse"/> SYSTEM BLUEPRINT</div><h1>Architecture <em>overview.</em></h1><p className="lead">A modular foundation based on the six domains in the XDaLeX concept map.</p>
          <div className="architecture-grid">
            {[
              [BrainCircuit,'Core LLM integration','Provider adapters, model selection, prompt routing and response normalization.','01'],
              [Cpu,'Hardware & infrastructure','Deployment runtime, compute providers, observability and future GPU workloads.','02'],
              [RadioTower,'Physical autonomy','Future device and robotics connectors, isolated behind permissioned interfaces.','03'],
              [Network,'Social intelligence & security','Future authorized data connectors, privacy controls, analytics and threat review.','04'],
              [Workflow,'Recursive optimization','Evaluation datasets, regression tests, feedback review and versioned prompt experiments.','05'],
              [Globe2,'Universal problem-solving','Specialized agents for research, science, systems design and socioeconomic analysis.','06']
            ].map(([Icon,title,desc,num])=><article className="architecture-card" key={num}><div className="arch-top"><Icon/><span>{num}</span></div><h3>{title}</h3><p>{desc}</p><div className="arch-line"/></article>)}
          </div>
          <div className="notice architecture-notice"><ShieldCheck size={17}/> Autonomy and self-modification are not enabled. Improvements should be proposed, evaluated, reviewed, and explicitly approved before deployment.</div>
        </section>}

        {activeTab === 'evaluation' && <section className="content-page">
          <div className="eyebrow"><span className="pulse"/> QUALITY & RELIABILITY</div><h1>Evaluation <em>laboratory.</em></h1><p className="lead">A transparent starting point for measuring system quality before expanding autonomy.</p>
          <div className="evaluation-grid">
            {[['Answer quality','Human review required','Review factual accuracy, completeness, and usefulness.'],['Reliability','Not yet benchmarked','Create repeatable test prompts and regression suites.'],['Safety','Human approval boundary','Test refusals, privacy handling, and tool permission checks.'],['Improvement loop','Proposal-only','Collect feedback and compare versioned prompt changes.']].map(([a,b,c])=><div className="eval-card" key={a}><div className="eval-icon"><Activity/></div><h3>{a}</h3><div className="eval-status">{b}</div><p>{c}</p></div>)}
          </div>
          <div className="control-card evaluation-note"><div className="card-kicker"><Terminal size={15}/> NEXT ENGINEERING MILESTONES</div><ol><li>Add test datasets and automated regression evaluation.</li><li>Add authenticated user accounts and isolated workspaces.</li><li>Add usage limits, audit trails, and provider cost telemetry.</li><li>Introduce tool execution only behind scoped permissions and human confirmation.</li></ol></div>
        </section>}
      </main>
    </div>
  );
}
