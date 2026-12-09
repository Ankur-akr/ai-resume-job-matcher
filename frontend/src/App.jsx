import { useState, useEffect } from 'react';
import axios from 'axios';
import { Briefcase, AlertCircle, Sun, Moon, CheckCircle2 } from 'lucide-react';
import ResumeInput from './components/ResumeInput';
import ResultList from './components/ResultList';

const API_BASE_URL = 'http://localhost:3000';

function App() {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [initStatus, setInitStatus] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.body.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // Auto-initialize the Endee DB with job data on load
  useEffect(() => {
    const initDb = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/init`);
        setInitStatus(res.data.message);
      } catch (err) {
        console.error('Failed to initialize DB:', err);
      }
    };
    initDb();
  }, []);

  const handleMatch = async (inputData) => {
    setIsLoading(true);
    setError('');
    setResults([]);

    try {
      let response;
      if (inputData.file) {
        const formData = new FormData();
        formData.append('resume', inputData.file);
        response = await axios.post(`${API_BASE_URL}/match`, formData);
      } else if (inputData.text) {
        response = await axios.post(`${API_BASE_URL}/match`, { resumeText: inputData.text });
      } else {
        throw new Error("No input provided.");
      }
      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to match resume. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle Theme">
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <h1>
          <Briefcase className="inline-block mr-2" size={36} />
          AI Resume Matcher
        </h1>
        <p>Find the best jobs based on your skills using Vector AI</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Built with <a href="https://endee.io/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}> Endee Vector Database</a>
        </p>
      </header>

      <div className="info-card">
        <h3><CheckCircle2 size={20} /> How It Works</h3>
        <ol>
          <li><strong>Input Resume:</strong> Upload your PDF resume or simply paste your skills as text below.</li>
          <li><strong>AI Analysis:</strong> Our intelligent LLM extracts your exact tech stack and capabilities.</li>
          <li><strong>Vector Match:</strong> We compare your profile against top job listings in our Endee Vector Database to find the perfect fit.</li>
        </ol>
      </div>

      <main className="main-layout">
        <section className="input-section">
          <ResumeInput onMatch={handleMatch} isLoading={isLoading} />
          {error && (
            <div style={{ color: 'var(--danger)', marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--danger-bg)', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid var(--danger)' }}>
              <AlertCircle size={24} />
              <span style={{ fontWeight: 500 }}>{error}</span>
            </div>
          )}
        </section>

        <section className="results-section">
          <ResultList results={results} isLoading={isLoading} />
        </section>
      </main>
    </div>
  );
}

export default App;
