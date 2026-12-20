import { useMemo, useState } from 'react';
import { filterSkills, skillCatalog } from './skills/skillCatalog.js';
import './skills-hub.css';

const categories = ['All', ...new Set(skillCatalog.map(skill => skill.category))];

export default function SkillsHub() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const visible = useMemo(() => filterSkills(skillCatalog, query, category), [query, category]);

  return (
    <section className="skills-hub" id="skills-hub" aria-labelledby="skills-hub-title">
      <div className="skills-hub-heading">
        <div>
          <span className="skills-hub-kicker">ONE PLACE · MANY CAPABILITIES</span>
          <h2 id="skills-hub-title">Unified Skills Hub</h2>
          <p>Find the right installed skill for your next creative or technical task.</p>
        </div>
        <div className="skills-hub-count"><strong>{visible.length}</strong><span>of {skillCatalog.length} skills</span></div>
      </div>
      <div className="skills-hub-controls">
        <label className="skills-hub-search">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search skills, tasks, or tools..." aria-label="Search skills" />
        </label>
        <div className="skills-hub-categories" aria-label="Filter skills by category">
          {categories.map(item => <button type="button" key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}
        </div>
      </div>
      <div className="skills-hub-grid">
        {visible.map(skill => (
          <button type="button" key={skill.id} className={'skills-hub-card' + (selected?.id === skill.id ? ' selected' : '')} onClick={() => setSelected(skill)} aria-pressed={selected?.id === skill.id}>
            <span className="skills-hub-card-category">{skill.category}</span>
            <strong>{skill.name}</strong>
            <small>{skill.summary}</small>
            <span className="skills-hub-card-status">Catalogue entry · integration not verified</span>
          </button>
        ))}
      </div>
      {visible.length === 0 && <p className="skills-hub-empty" role="status">No matching skills. Try another search.</p>}
      {selected && (
        <aside className="skills-hub-detail" aria-live="polite">
          <button type="button" className="skills-hub-close" onClick={() => setSelected(null)} aria-label="Close skill details">×</button>
          <span>{selected.category}</span>
          <h3>{selected.name}</h3>
          <p>{selected.summary}</p>
          <small>Source: {selected.source} · Status: catalogue only. This listing does not mean the skill can be executed by the website.</small>
        </aside>
      )}
      <p className="skills-hub-note">Skills are grouped here for discovery. External plugin actions still require their own supported connection and authorization; provider keys are never stored in this catalogue.</p>
    </section>
  );
}
