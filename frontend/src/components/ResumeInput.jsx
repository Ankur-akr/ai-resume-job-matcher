import { useState, useRef } from 'react';
import { Loader2, Zap, Upload, FileText, X } from 'lucide-react';

const ResumeInput = ({ onMatch, isLoading }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setText(''); // clear text if file is uploaded
    } else {
      alert("Please upload a valid PDF file.");
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleMatch = () => {
    if (file) {
      onMatch({ file });
    } else if (text.trim()) {
      onMatch({ text });
    }
  };

  return (
    <div className="card">
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
        Your Resume
      </h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
        Upload a PDF resume or paste your skills/text below.
      </p>
      
      {!file ? (
        <>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
             <input 
                type="file" 
                accept="application/pdf"
                style={{ display: 'none' }}
                ref={fileInputRef}
                onChange={handleFileChange}
             />
             <button 
                className="btn" 
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
             >
                <Upload size={18} />
                Upload PDF
             </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>OR</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
          </div>
          <textarea
            className="textarea"
            placeholder="Enter your resume text here (e.g., 'Java, REST APIs, MySQL')..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
          />
        </>
      ) : (
        <div style={{ 
          padding: '1.5rem', 
          border: '1px solid var(--border-color)', 
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
          background: 'rgba(56, 189, 248, 0.05)'
        }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
             <FileText size={24} color="var(--primary)" />
             <span style={{ fontWeight: 500 }}>{file.name}</span>
           </div>
           <button 
             onClick={handleRemoveFile}
             disabled={isLoading}
             style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
           >
             <X size={20} />
           </button>
        </div>
      )}
      
      <button 
        className="btn" 
        onClick={handleMatch}
        disabled={isLoading || (!text.trim() && !file)}
        style={{ marginTop: file ? '1rem' : '0' }}
      >
        {isLoading ? (
          <>
            <Loader2 className="spinner" size={18} />
            Analyzing...
          </>
        ) : (
          <>
            <Zap size={18} />
            Match Jobs
          </>
        )}
      </button>
    </div>
  );
};

export default ResumeInput;
