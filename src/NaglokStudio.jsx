import { useMemo, useState } from 'react';
import { buildNaglokProject, createNaglokScenes, scenesToCsv } from './naglokProject.js';

function downloadText(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function timecode(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

export default function NaglokStudio() {
  const [scenes, setScenes] = useState(() => createNaglokScenes());
  const [selectedId, setSelectedId] = useState(1);
  const [chapterFilter, setChapterFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const selected = scenes.find((scene) => scene.id === selectedId) || scenes[0];
  const chapters = useMemo(() => [...new Set(scenes.map((scene) => scene.chapter))], [scenes]);
  const filteredScenes = useMemo(() => scenes.filter((scene) => {
    const matchesChapter = chapterFilter === 'all' || scene.chapter === chapterFilter;
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'ready' ? scene.ready : !scene.ready);
    const needle = search.trim().toLocaleLowerCase();
    const matchesSearch = !needle || `${scene.id} ${scene.chapter} ${scene.narration}`.toLocaleLowerCase().includes(needle);
    return matchesChapter && matchesStatus && matchesSearch;
  }), [scenes, chapterFilter, statusFilter, search]);
  const readyCount = scenes.filter((scene) => scene.ready).length;
  const progress = Math.round((readyCount / scenes.length) * 100);

  function updateSelected(field, value) {
    setScenes((current) => current.map((scene) => scene.id === selectedId ? { ...scene, [field]: value } : scene));
  }

  function exportJson() {
    const project = buildNaglokProject(scenes);
    downloadText('naglok-30-minute-production-plan.json', JSON.stringify(project, null, 2), 'application/json;charset=utf-8');
  }

  function exportCsv() {
    downloadText('naglok-180-scenes.csv', scenesToCsv(scenes), 'text/csv;charset=utf-8');
  }

  return (
    <section id="naglok-studio" className="naglok-wrap">
      <div className="naglok-inner">
        <div className="naglok-topline"><span>✦ AR'S AI · MYTHOLOGY PROJECT</span><span className="naglok-plan-badge">STORYBOARD MODE</span></div>
        <div className="naglok-heading">
          <div>
            <h2>NAGLOK <span>– नागलोक की रहस्यमयी कथा</span></h2>
            <p>30 मिनट की हिंदी पौराणिक 3D वीडियो के लिए पूरा scene-by-scene production planner.</p>
          </div>
          <div className="naglok-actions">
            <button type="button" onClick={exportJson}>↓ Export JSON</button>
            <button type="button" onClick={exportCsv}>↓ Export CSV</button>
          </div>
        </div>

        <div className="naglok-stats">
          <div><strong>30:00</strong><span>Target duration</span></div>
          <div><strong>180</strong><span>Scenes · 10 sec each</span></div>
          <div><strong>16:9</strong><span>YouTube widescreen</span></div>
          <div><strong>{readyCount}/180</strong><span>Scenes marked ready</span></div>
        </div>

        <div className="naglok-warning" role="note">
          <strong>ध्यान दें:</strong> यह storyboard और prompt बनाने वाला टूल है। JSON/CSV export करने से MP4 वीडियो render नहीं होता। असली 3D clips, Hindi voice और BGM बनाने के लिए अलग AI/GPU rendering service connect करनी होगी।
        </div>

        <div className="naglok-progress">
          <div><strong>Production preparation</strong><span>{progress}% · {readyCount} of 180 scenes</span></div>
          <div className="naglok-progress-track"><span style={{ width: `${progress}%` }} /></div>
        </div>

        <div className="naglok-layout">
          <aside className="naglok-sidebar">
            <h3>Chapters · 12</h3>
            <button type="button" className={chapterFilter === 'all' ? 'active' : ''} onClick={() => setChapterFilter('all')}>All chapters <span>180</span></button>
            {chapters.map((chapter, index) => (
              <button type="button" key={chapter} className={chapterFilter === chapter ? 'active' : ''} onClick={() => { setChapterFilter(chapter); const first = scenes.find((scene) => scene.chapter === chapter); if (first) setSelectedId(first.id); }}>
                <span>{String(index + 1).padStart(2, '0')} · {chapter}</span>
                <span>15</span>
              </button>
            ))}
          </aside>

          <div className="naglok-workspace">
            <div className="naglok-filterbar">
              <label>Search scenes<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Scene number or story text" /></label>
              <label>Scene status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All scenes</option><option value="ready">Ready</option><option value="pending">Pending</option></select></label>
            </div>
            <div className="naglok-scene-list">
              {filteredScenes.map((scene) => (
                <button type="button" key={scene.id} className={'naglok-scene-row' + (selectedId === scene.id ? ' selected' : '')} onClick={() => setSelectedId(scene.id)}>
                  <span className="naglok-scene-number">{String(scene.id).padStart(3, '0')}</span>
                  <span className="naglok-scene-summary"><strong>{scene.chapter}</strong><small>{timecode(scene.startSeconds)} – {timecode(scene.endSeconds)} · {scene.narration}</small></span>
                  <span className={'naglok-status-dot' + (scene.ready ? ' ready' : '')} aria-label={scene.ready ? 'Ready' : 'Pending'} />
                </button>
              ))}
              {filteredScenes.length === 0 && <p className="naglok-empty">इस filter में कोई scene नहीं मिला।</p>}
            </div>
          </div>
        </div>

        {selected && <div className="naglok-editor">
          <div className="naglok-editor-head">
            <div><span>SCENE {String(selected.id).padStart(3, '0')} · {timecode(selected.startSeconds)} – {timecode(selected.endSeconds)}</span><h3>{selected.chapter}</h3></div>
            <label className="naglok-ready-toggle"><input type="checkbox" checked={selected.ready} onChange={(event) => updateSelected('ready', event.target.checked)} /> Mark scene ready</label>
          </div>
          <label className="naglok-edit-field">Hindi narration<textarea rows={3} value={selected.narration} onChange={(event) => updateSelected('narration', event.target.value)} /></label>
          <label className="naglok-edit-field">Visual prompt<textarea rows={4} value={selected.visualPrompt} onChange={(event) => updateSelected('visualPrompt', event.target.value)} /></label>
          <div className="naglok-motion-grid">
            <label className="naglok-edit-field">Character Motion<textarea rows={3} value={selected.characterMotion} onChange={(event) => updateSelected('characterMotion', event.target.value)} /></label>
            <label className="naglok-edit-field">Camera Motion<textarea rows={3} value={selected.cameraMotion} onChange={(event) => updateSelected('cameraMotion', event.target.value)} /></label>
            <label className="naglok-edit-field">Background Motion<textarea rows={3} value={selected.backgroundMotion} onChange={(event) => updateSelected('backgroundMotion', event.target.value)} /></label>
          </div>
          <div className="naglok-editor-foot"><span>Male Hindi narration · Mysterious-to-divine orchestral BGM · No captions or watermark</span><span>{selected.ready ? '✓ Ready for production' : '○ Awaiting review'}</span></div>
        </div>}
      </div>
    </section>
  );
}
