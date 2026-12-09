import { CheckCircle2, XCircle } from 'lucide-react';

const ResultList = ({ results, isLoading }) => {
  if (isLoading) {
    return (
      <div className="card empty-state">
        <p>Analyzing your resume...</p>
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="card empty-state">
        <p>Your job matches will appear here.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>
        Top Recommended Jobs
      </h2>
      
      <div className="results-container">
        {results.map((result, idx) => (
          <div key={idx} className="result-item">
            <div className="result-header">
              <span className="job-title">{result.job}</span>
              <span className="match-badge">
                <CheckCircle2 size={16} />
                {result.match} Match
              </span>
            </div>
            
            <div className="skills-container">
              <span className="skills-label">Missing Skills:</span>
              {result.missing_skills && result.missing_skills.length > 0 ? (
                <div>
                  {result.missing_skills.map((skill, sIdx) => (
                    <span key={sIdx} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="no-missing" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <CheckCircle2 size={14} />
                  You have all the required skills!
                </div>
              )}
            </div>
            
            {result.explanation && (
              <div className="explanation-container" style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-primary)', borderLeft: '3px solid var(--primary)' }}>
                <strong style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI Advisor Insight:</strong>
                {result.explanation}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResultList;
