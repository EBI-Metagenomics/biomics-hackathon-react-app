import { GeneViewer } from 'mgnify-jbrowse';
import { useState } from 'react';
import FileInputArea from './components/FileInputArea';
import Dropzone from 'react-dropzone';
import { useCallback } from 'react';


function App() {
  // State to hold blob URLs and trigger blob config
  const [blobUrls, setBlobUrls] = useState(null);
  const [showBlobConfig, setShowBlobConfig] = useState(false);

  // Callback to receive blob URLs from FileInputArea
  const handleBlobsReady = useCallback((urls) => {
    setBlobUrls(urls);
    setShowBlobConfig(true);
  }, []);

  return (
    <div style={{ padding: 16 }}>
      <h1>Biomics Recap Demo</h1>
      {/* File input area, pass callback for blobs */}
      <FileInputArea onBlobsReady={handleBlobsReady} />
      {/* Show GeneViewer with blob config after blobs are ready and button pressed */}
      {showBlobConfig && blobUrls && (
        <GeneViewer
          assembly={{
            name: 'User Blob Assembly',
            fasta: {
              fastaUrl: blobUrls.fastaBGZ,
              faiUrl: blobUrls.fastafai,
              gziUrl: blobUrls.fastaGzi,
            },
          }}
          annotation={{
            name: 'User Blob Annotations',
            gff: {
              gffUrl: blobUrls.gffBGZ,
              csiUrl: blobUrls.gffCsi,
              gffAdapterMode: 'plain', // Use 'plain' mode to avoid HEAD requests on blob URLs
            },
          }}
          ui={{
            showLegends: true,
            showFeaturePanel: true,
            showGenesInViewTable: true,
            genesInViewTypes: ["gene"]
          }}
          heightPx={600}
        />
      )}
    </div>
  );
}

export default App;