import { useState } from 'react';
import VideoStudio from './VideoStudio.jsx';
import NaglokStudio from './NaglokStudio.jsx';
import EarnCredits from './EarnCredits.jsx';
import ToolsLibrary from './ToolsLibrary.jsx';
import SkillsHub from './SkillsHub.jsx';
import './tools-library.css';
import './home-page.css';
import AdPlacements from './AdPlacements.jsx';

const modes = [
  { id:'image', icon:'▧', title:'Image to Video', desc:'Bring photos to life', from:'landscape', to:'motion', accent:'blue', action:'Animate an image' },
  { id:'video', icon:'▣', title:'Video to Video', desc:'Reimagine your footage', from:'footage', to:'anime', accent:'purple', action:'Restyle a video' },
  { id:'text', icon:'✧', title:'Text to Video', desc:'Turn words into worlds', from:'prompt', to:'dragon', accent:'blue', action:'Create from a prompt' },
  { id:'sound', icon:'◉', title:'Sound to Video', desc:'Visuals driven by audio', from:'wave', to:'concert', accent:'cyan', action:'Create from sound' }
];

export default function App() {
  const [selected,setSelected] = useState('image');
  const [notice,setNotice] = useState('');
  function openMode(mode) {
    if (mode === 'text') {
      setNotice('Text-to-video is not available yet. Choose Image, Video or Sound to open a supported workflow.');
      document.getElementById('ai-video-studio')?.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    setSelected(mode);
    setNotice('');
    document.getElementById('ai-video-studio')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  return (
    <div className="ar-site ar-home-redesign">
      <header className="ar-header ar-header-premium">
        <a href="#home" className="ar-logo" aria-label="AR's AI home">
          <span className="ar-logo-icon">▶</span>
          <span><strong>AR's AI</strong> <em>Studio</em><small>✦ YOUR CREATIVE UNIVERSE</small></span>
        </a>
        <nav className="ar-nav" aria-label="Main navigation">
          <a href="#home" className="ar-nav-active">Home</a>
          <a href="#ai-video-studio">AI Studio</a>
          <a href="#naglok-studio">Naglok</a>
          <a href="#skills-hub">Skills Hub</a>
          <a href="#tools-library">Tools</a>
          <a href="#earn-credits">Credits</a>
        </nav>
        <a className="ar-header-cta" href="#ai-video-studio">Open Studio <span>↗</span></a>
      </header>

      <main id="home">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <div className="home-live-pill"><span /> YOUR IDEAS, POWERED BY AI <i>·</i> CREATIVE STUDIO</div>
            <h1 id="home-title">Imagine it.<br/><span>Create the extraordinary.</span></h1>
            <p className="home-hero-lead">Create cinematic videos, bring images to life, explore powerful creative tools and build stories that people remember — all from one studio.</p>
            <div className="home-hero-actions">
              <a className="home-primary-cta" href="#ai-video-studio">Start Creating <span>↗</span></a>
              <a className="home-secondary-cta" href="#naglok-studio"><span>▶</span> Explore Naglok Studio</a>
            </div>
            <div className="home-trust-row">
              <span><b>✦</b> Free-first tools</span>
              <span><b>◇</b> Creator workspace</span>
              <span><b>⚡</b> Built for big ideas</span>
            </div>
          </div>
          <div className="home-hero-art" aria-label="Abstract cinematic preview artwork">
            <div className="home-art-orbit home-orbit-one" />
            <div className="home-art-orbit home-orbit-two" />
            <div className="home-art-glow" />
            <div className="home-art-frame">
              <div className="home-art-top"><span>✦ AR'S AI / CREATIVE PREVIEW</span><span className="home-art-live">● LIVE CONCEPT</span></div>
              <div className="home-art-scene">
                <div className="home-art-moon" />
                <div className="home-art-mountain home-mountain-back" />
                <div className="home-art-mountain home-mountain-front" />
                <div className="home-art-figure">✦</div>
                <div className="home-art-scene-caption"><small>YOUR NEXT MASTERPIECE</small><strong>Beyond imagination.</strong></div>
              </div>
              <div className="home-art-bottom"><span><i /> CINEMATIC MODE</span><span>16:9 <b>·</b> PREVIEW ONLY</span></div>
            </div>
            <div className="home-float-card home-float-top"><span>✧</span><div><strong>One creative space</strong><small>Ideas to production</small></div></div>
            <div className="home-float-card home-float-bottom"><span>◈</span><div><strong>Make it yours</strong><small>Explore your workflow</small></div></div>
          </div>
          <div className="home-hero-bottom"><span>SCROLL TO EXPLORE</span><span className="home-scroll-line" /><span>01 / 04</span></div>
        </section>

        <section className="home-quick-section" aria-label="Quick start creation modes">
          <div className="home-section-heading">
            <div><span className="home-eyebrow">PICK YOUR STARTING POINT</span><h2>What will you create today?</h2></div>
            <p>Choose a workflow and jump straight into the studio.</p>
          </div>
          <div className="ar-tools home-mode-grid">
            {modes.map(m=>(
              <button type="button" key={m.id} className={'ar-tool ar-tool-'+m.accent+(selected===m.id?' ar-selected':'')} onClick={()=>openMode(m.id)}>
                <span className="ar-tool-heading"><span className="ar-mode-icon">{m.icon}</span><span><strong>{m.title}</strong><small>{m.desc}</small></span><span className="ar-tool-chevron">↗</span></span>
                <span className="ar-visual-row">
                  <span className={'ar-visual ar-'+m.from}>{m.id==='text'?<span className="ar-prompt-copy">A majestic dragon above ancient mountains...</span>:m.id==='sound'?<span className="ar-wave-bars">▂▅▇▃▆▂▇▅▃▆▂</span>:<span className="ar-preview-label">{m.id==='image'?'YOUR IMAGE':'YOUR VIDEO'}</span>}</span>
                  <span className="ar-arrow">➜</span>
                  <span className={'ar-visual ar-'+m.to}><span className="ar-play">▶</span><span className="ar-preview-label">NEW WORLD</span></span>
                </span>
                <span className="ar-tool-footer"><span>{m.action}</span><span>↗</span></span>
              </button>
            ))}
          </div>
          {notice && <p role="status" className="ar-notice">{notice}</p>}
        </section>

        <section className="home-workspace-strip" aria-label="Explore the creative workspace">
          <a href="#ai-video-studio"><span className="home-workspace-icon">✦</span><span><small>CREATE</small><strong>AI Video Studio</strong><em>Shape your next video</em></span><b>↗</b></a>
          <a href="#naglok-studio"><span className="home-workspace-icon">🐍</span><span><small>STORYTELLING</small><strong>Naglok Studio</strong><em>Build a 30-minute epic</em></span><b>↗</b></a>
          <a href="#skills-hub"><span className="home-workspace-icon">⌘</span><span><small>DISCOVER</small><strong>Skills Hub</strong><em>Explore creative skills</em></span><b>↗</b></a>
          <a href="#tools-library"><span className="home-workspace-icon">◇</span><span><small>EXPLORE</small><strong>Tools Library</strong><em>Find useful tools</em></span><b>↗</b></a>
        </section>

        <div className="ar-studio-heading" id="about"><div><span>✦ AR'S AI VIDEO STUDIO</span><h2>Your ideas. Your cinematic world.</h2><p>Upload your source, describe your scene, then generate when an AI model is connected.</p></div><a href="#ai-video-studio">Open Studio <b>↗</b></a></div>
        <div className="ar-feature-row"><span><b>✦</b> Cinematic Motion</span><span><b>◇</b> Creative Video Effects</span><span><b>◈</b> AI Animation</span><span><b>⚡</b> GPU Powered (when connected)</span></div>
        <AdPlacements format="banner"/>
        <VideoStudio initialMode={selected === 'text' ? 'image' : selected}/>
        <AdPlacements format="native"/>
        <NaglokStudio/>
        <SkillsHub/>
        <ToolsLibrary/>
        <EarnCredits/>
      </main>
      <footer className="ar-footer"><strong>▶ AR's AI Studio</strong><span>Independent creative project · Video generation depends on available model and GPU providers</span></footer>
    </div>
  );
}
