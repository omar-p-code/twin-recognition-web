import React, { useEffect, useState, useCallback } from 'react';
import SubjectCard from './components/SubjectCard';
import CropModal from './components/CropModal';
import ResultCard from './components/ResultCard';
import { API_BASE_URL, COLORS, DEFAULT_THRESHOLDS, HISTORY_KEY } from '../constants';
import './App.css';

type MatchLabel = 'same_person' | 'twins' | 'different';

interface HistoryEntry {
  id: string;
  label: MatchLabel;
  confidence: number;
  distance: number;
  timestamp: number;
}

const App: React.FC = () => {
  const [imageA, setImageA] = useState<string | null>(null);
  const [imageB, setImageB] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<{ label: MatchLabel; confidence: number; distance: number } | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [modelLive, setModelLive] = useState(false);
  const [modelChecked, setModelChecked] = useState(false);
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);

  // Crop modal state
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropTarget, setCropTarget] = useState<'A' | 'B' | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(HISTORY_KEY);
    if (stored) setHistory(JSON.parse(stored));
  }, []);

  // Check API health to get thresholds and model status
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/health`);
        if (res.ok) {
          const data = await res.json();
          setModelLive(data.checkpoint_loaded ?? false);
          if (data.threshold_same !== undefined) {
            setThresholds({
              TH_SAME: data.threshold_same,
              TH_TWIN: data.threshold_twin ?? DEFAULT_THRESHOLDS.TH_TWIN,
            });
          }
        } else {
          setModelLive(false);
        }
      } catch {
        setModelLive(false);
      } finally {
        setModelChecked(true);
      }
    };
    checkHealth();
  }, []);

  // Save to history
  const saveToHistory = useCallback((entry: HistoryEntry) => {
    setHistory(prev => {
      const updated = [entry, ...prev].slice(0, 20);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Handle file selection for crop
  const handleSelectFile = (file: File, target: 'A' | 'B') => {
    setCropFile(file);
    setCropTarget(target);
  };

  // Crop done callback
  const handleCropDone = (dataUrl: string) => {
    if (cropTarget === 'A') {
      setImageA(dataUrl);
    } else if (cropTarget === 'B') {
      setImageB(dataUrl);
    }
    setCropFile(null);
    setCropTarget(null);
  };

  // Convert data URL to Blob for FormData
  const dataURLtoBlob = (dataurl: string) => {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  };

  // Analyze via API
  const handleAnalyze = async () => {
    if (!imageA || !imageB) return;
    setAnalyzing(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('img1', dataURLtoBlob(imageA), 'a.jpg');
      formData.append('img2', dataURLtoBlob(imageB), 'b.jpg');

      const res = await fetch(`${API_BASE_URL}/compare`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Server error');
      }

      const data = await res.json();
      const label: MatchLabel = data.label;
      const confidence: number = data.confidence;
      const distance: number = data.distance;

      setResult({ label, confidence, distance });

      // Save to history
      const entry: HistoryEntry = {
        id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
        label,
        confidence,
        distance,
        timestamp: Date.now(),
      };
      saveToHistory(entry);
    } catch (error) {
      console.error('Analysis error:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  // Reset everything
  const handleReset = () => {
    setImageA(null);
    setImageB(null);
    setResult(null);
  };

  const canAnalyze = !!imageA && !!imageB && !analyzing;

  // Helper to get color for label
  const labelColor = (label: MatchLabel) => {
    switch (label) {
      case 'same_person': return COLORS.success;
      case 'twins': return COLORS.warning;
      case 'different': return COLORS.destructive;
      default: return COLORS.mutedForeground;
    }
  };

  const labelName = (label: MatchLabel) => {
    switch (label) {
      case 'same_person': return 'Same Person';
      case 'twins': return 'Likely Twins';
      case 'different': return 'Different';
      default: return 'Unknown';
    }
  };

  const statusColor = modelLive ? COLORS.primary : COLORS.warning;
  const statusLabel = !modelChecked ? 'LOADING' : modelLive ? 'LIVE MODEL' : 'DEMO';

  return (
    <>
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="icon-circle" style={{ backgroundColor: COLORS.primary + '20', borderColor: COLORS.primary + '40' }}>
            <span style={{ color: COLORS.primary }}>⚙️</span>
          </div>
          <div>
            <h1 className="header-title">Twin Recognition</h1>
            <p className="header-sub">Biometric Face Analysis</p>
          </div>
        </div>
        <div className="status-row">
          <span className="status-dot" style={{ backgroundColor: statusColor }}></span>
          <span className="status-text" style={{ color: statusColor }}>{statusLabel}</span>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="scroll">
        <div className="scroll-content">
          {/* Demo banner */}
          {modelChecked && !modelLive && (
            <div className="demo-banner">
              <span>ⓘ</span>
              <p className="demo-banner-text">
                Running in demo mode – check your API connection.
              </p>
            </div>
          )}

          {/* Subject Cards */}
          <div className="cards-row">
            <div className="card-wrap">
              <SubjectCard
                label="Subject A"
                accentColor={COLORS.primary}
                imageUrl={imageA}
                onSelectFile={(file) => handleSelectFile(file, 'A')}
                subject="A"
              />
            </div>
            <div className="card-wrap">
              <SubjectCard
                label="Subject B"
                accentColor={COLORS.accent}
                imageUrl={imageB}
                onSelectFile={(file) => handleSelectFile(file, 'B')}
                subject="B"
              />
            </div>
          </div>

          {/* VS divider */}
          <div className="vs-divider">
            <div className="vs-line"></div>
            <div className="vs-badge">VS</div>
            <div className="vs-line"></div>
          </div>

          {/* Analyze button */}
          <button
            className="analyze-btn"
            disabled={!canAnalyze}
            onClick={handleAnalyze}
            style={{ backgroundColor: canAnalyze ? COLORS.primary : COLORS.muted }}
          >
            {analyzing ? (
              <>
                <div className="spinner"></div>
                <span>RUNNING MODEL...</span>
              </>
            ) : (
              <>
                <span>⚡</span>
                <span>RUN ANALYSIS</span>
              </>
            )}
          </button>

          {/* Reset */}
          {(imageA || imageB || result) && (
            <button className="reset-btn" onClick={handleReset}>
              🔄 Clear & Reset
            </button>
          )}

          {/* Result */}
          {result && (
            <ResultCard
              label={result.label}
              confidence={result.confidence}
              distance={result.distance}
            />
          )}

          {/* History */}
          <div className="history-section">
            <h2 className="section-title">Recent Analyses</h2>
            {history.length === 0 ? (
              <div className="empty-history">No analyses yet</div>
            ) : (
              history.slice(0, 5).map((entry) => (
                <div key={entry.id} className="history-card">
                  <div>
                    <span
                      className="history-label"
                      style={{ color: labelColor(entry.label) }}
                    >
                      {labelName(entry.label)}
                    </span>
                    <p className="history-time">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  <span
                    className="history-confidence"
                    style={{ color: labelColor(entry.label) }}
                  >
                    {Math.round(entry.confidence)}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <span>ResNet50 · FastAPI · v2.0</span>
        <span style={{ color: statusColor }}>● {statusLabel}</span>
      </footer>

      {/* Crop Modal */}
      {cropFile && cropTarget && (
        <CropModal
          file={cropFile}
          onCropDone={handleCropDone}
          onClose={() => {
            setCropFile(null);
            setCropTarget(null);
          }}
        />
      )}
    </>
  );
};

export default App;