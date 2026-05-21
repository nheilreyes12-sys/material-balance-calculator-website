import React from 'react';

const AboutPage = ({ onNavigate }) => (
  <div style={{ flex: 1, padding: '40px 52px 60px', maxWidth: 820, margin: '0 auto', width: '100%' }}>
    <div className="section-tag">01 — About the Simulation</div>
    <h2 className="section-title" style={{ 
  fontFamily: '"Syne", sans-serif', 
  fontWeight: 800, 
  fontSize: '42px', // Adjust size as needed for your layout
  lineHeight: '1.1',
  textTransform: 'none',
  letterSpacing: '-0.02em'
}}>
  <span style={{ color: '#FFFFFF', display: 'block' }}>
    Welcome to ABC's
  </span>
  <span style={{ color: '#E69B1E', display: 'block' }}>
    ResSim Lab
  </span>
</h2> <br />
    
    {/* Corrected: Changed outer <p> to a <div> to allow nested paragraphs */}
    <div className="section-sub" style={{ marginBottom: 32, textAlign: 'justify' }}>
      <p style={{ marginBottom: 20 }}>
        ABC's ResSim Lab is a guided reservoir engineering simulation platform developed to simplify the application of the Material Balance Equation (MBE). It integrates essential components such as organized variables, unit conversions, and a complete set of formulas into a single, user-friendly system.
      </p>

      <p style={{ marginBottom: 20 }}>
        The simulation utilizes structured if–else conditions to guide users in selecting the appropriate equations based on reservoir conditions, fluid behavior, and drive mechanisms. This logical workflow minimizes errors and ensures accurate, step-by-step problem solving.
      </p>

      <p style={{ marginBottom: 20 }}>
        In addition, the platform features graph interpretation and analysis tools, allowing users to visualize reservoir performance trends such as pressure decline, production behavior, and drive indices. These visual insights help deepen understanding and support more informed analysis.
      </p>

      <p style={{ marginBottom: 20 }}>
        To enhance usability, the system also includes an export to PDF function, enabling users to generate a comprehensive summary of inputs, results, and interpretations for documentation, reporting, or academic submission.
      </p>

      <p>
        Designed for students and aspiring reservoir engineers, ABC's ResSim Lab serves as both an analytical tool and a learning platform—making complex MBE calculations more accessible, systematic, and efficient.
      </p>
    </div>

    <h2 className="section-title"><span className="accent">ABC’s FEATURES</span></h2>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 32 }}>
      {[
        { title: 'Guided MBE Workflow', desc: 'Structured if–else conditions select the correct equations based on reservoir type, fluid behavior, and drive mechanism.', icon: '🔬', color: 'var(--accent2)' },
        { title: 'Graph Analysis Tools', desc: 'Visualize pressure decline, production behavior, and drive indices to deepen reservoir performance understanding. ', icon: '⚙️', color: 'var(--accent)' },
        { title: 'Export to PDF', desc: 'Generate a complete summary of inputs, results, and interpretations for documentation or academic submission.', icon: '📊', color: 'var(--green)' },
        { title: 'Student-Friendly Design', desc: 'Built for students and aspiring reservoir engineers — systematic, accessible, and efficient problem solving.', icon: '📋', color: 'var(--purple)' },
      ].map(f => (
        <div key={f.title} className="card" style={{ borderLeft: `3px solid ${f.color}` }}>
          <div style={{ fontSize: 22, marginBottom: 10 }}>{f.icon}</div>
          <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15, color: f.color, marginBottom: 6 }}>{f.title}</div>
          <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.65 }}>{f.desc}</p>
        </div>
      ))}
    </div>

    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      <button className="btn btn-teal" onClick={() => onNavigate('launch')}>Launch Simulation →</button>
      <button className="btn btn-ghost" onClick={() => onNavigate('concepts')}>View Formulas</button>
    </div>
  </div>
);

export default AboutPage;