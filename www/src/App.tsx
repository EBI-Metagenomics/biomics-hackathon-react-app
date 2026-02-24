import { GeneViewer } from 'mgnify-jbrowse';
import { useState, useCallback } from 'react';
import FileInputArea from './components/FileInputArea';
import type { BlobUrls } from './components/FileInputArea';
import './App.css';

function App() {
  const [blobUrls, setBlobUrls] = useState<BlobUrls | null>(null);
  const [showBlobConfig, setShowBlobConfig] = useState(false);

  const handleBlobsReady = useCallback((urls: BlobUrls) => {
    setBlobUrls(urls);
    setShowBlobConfig(true);
  }, []);

  const handleReset = useCallback(() => {
    setShowBlobConfig(false);
    setBlobUrls(null);
  }, []);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="app-logo">🧬</span>
            Biomics Genome Viewer
          </h1>
          <p className="app-subtitle">
            Advanced genomic visualization and analysis platform
          </p>
          <span className="app-badge">Powered by MGnify-JBrowse</span>
        </div>
      </header>

      <main className={`app-main ${showBlobConfig ? 'has-viewer' : 'no-viewer'}`}>
        {!showBlobConfig && (
          <section className="section upload-section">
            <div className="section-card">
              <div className="section-header">
                <h2 className="section-title">Upload Genomic Data</h2>
                <p className="section-description">
                  Upload your FASTA and GFF files to visualize genomic features,
                  annotations, and explore sequence data in an interactive genome browser.
                </p>
              </div>
              <FileInputArea onBlobsReady={handleBlobsReady} />
            </div>
          </section>
        )}

        {showBlobConfig && blobUrls && (
          <section className="section viewer-section">
            <div className="viewer-container">
              <div className="viewer-header">
                <h3 className="viewer-title">
                  <span>🧬</span>
                  Genome Browser
                </h3>
                <div className="viewer-actions">
                  <span className="viewer-badge">Live View</span>
                  <button onClick={handleReset} className="btn-reset">
                    ← Upload New Files
                  </button>
                </div>
              </div>
              <div className="viewer-content">
                <GeneViewer
                  assembly={{
                    name: 'User Genome Assembly',
                    fasta: {
                      fastaUrl: blobUrls.fastaBGZ,
                      faiUrl: blobUrls.fastafai,
                      gziUrl: blobUrls.fastaGzi,
                    },
                  }}
                  annotation={{
                    name: 'Genome Annotations',
                    gff: {
                      gffUrl: blobUrls.gffBGZ,
                      tbiUrl: blobUrls.gffTbi,
                    },
                  }}
                  ui={{
                    showLegends: true,
                    showFeaturePanel: true,
                    showGenesInViewTable: true,
                    genesInViewTypes: ["gene"]
                  }}
                  heightPx={750}
                />
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;