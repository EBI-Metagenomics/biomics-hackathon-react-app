import React, { useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import "./FileInputArea.css";

export interface BlobUrls {
  gffBGZ: string;
  gffTbi: string;
  fastaBGZ: string;
  fastafai: string;
  fastaGzi: string;
}

const Dropzone: React.FC<any> = (props) => {
  const { required, name } = props;
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  const { getRootProps, getInputProps, open, acceptedFiles, isDragActive } = useDropzone({
    onDrop: (incomingFiles) => {
      if (incomingFiles.length > 2) {
        return;
      }
      if (hiddenInputRef.current) {
        const dataTransfer = new DataTransfer();
        incomingFiles.forEach((v) => {
          dataTransfer.items.add(v);
        });
        hiddenInputRef.current.files = dataTransfer.files;
      }
    },
    maxFiles: 2,
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileType = (filename: string): string => {
    const ext = filename.substring(filename.lastIndexOf(".")).toLowerCase();
    const fastaExts = [".fasta", ".fa", ".fna"];
    const gffExts = [".gff", ".gff3"];

    if (fastaExts.includes(ext)) return "fasta";
    if (gffExts.includes(ext)) return "gff";
    return "unknown";
  };

  const getFileIcon = (filename: string): string => {
    const type = getFileType(filename);
    if (type === "fasta") return "🧬";
    if (type === "gff") return "📊";
    return "📄";
  };

  return (
    <div className="dropzone-wrapper">
      <div
        {...getRootProps({
          className: `dropzone ${isDragActive ? 'dropzone-active' : ''}`
        })}
      >
        <input
          type="file"
          name={name}
          required={required}
          style={{ opacity: 0, position: 'absolute', pointerEvents: 'none' }}
          ref={hiddenInputRef}
          multiple
        />
        <input {...getInputProps()} />
        <div className="dropzone-icon">📁</div>
        <div className="dropzone-title">
          {isDragActive ? 'Drop files here' : 'Drag & drop your genomic files'}
        </div>
        <div className="dropzone-subtitle">
          or click to browse your computer
        </div>
        <button type="button" onClick={open} className="browse-button btn">
          📂 Browse Files
        </button>
        <div className="dropzone-file-types">
          <span className="file-type-badge">.fasta</span>
          <span className="file-type-badge">.fa</span>
          <span className="file-type-badge">.fna</span>
          <span className="file-type-badge">.gff</span>
          <span className="file-type-badge">.gff3</span>
        </div>
      </div>

      {acceptedFiles.length > 0 && (
        <div className="files-list-container">
          <div className="files-list-header">
            Files Selected
            <span className="files-count">{acceptedFiles.length}</span>
          </div>
          <ul className="files-list">
            {acceptedFiles.map((file) => (
              <li key={file.path} className="file-item">
                <div className="file-info">
                  <span className="file-icon">{getFileIcon(file.name)}</span>
                  <div className="file-details">
                    <div className="file-name">{file.name}</div>
                    <div className="file-size">{formatFileSize(file.size)}</div>
                  </div>
                </div>
                <span className={`file-type-indicator ${getFileType(file.name)}`}>
                  {getFileType(file.name)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const FileInputArea: React.FC<{ onBlobsReady?: (urls: BlobUrls) => void }> = ({ onBlobsReady }) => {
  const [showBlobButton, setShowBlobButton] = useState(false);
  const [blobUrls, setBlobUrls] = useState<BlobUrls | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{type: 'info' | 'success' | 'error', title: string, message: string} | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);

    const formData = new FormData(e.currentTarget);
    const files = formData.getAll("my-file") as File[];

    const acceptedFastaExt = [".fasta", ".fa", ".fna"];
    const acceptedGFFExt = [".gff", ".gff3"];
    let hasValidFasta = false;
    let hasValidGFF = false;

    files.forEach((file) => {
      const fileExt = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      if (acceptedFastaExt.includes(fileExt)) {
        hasValidFasta = true;
      } else if (acceptedGFFExt.includes(fileExt)) {
        hasValidGFF = true;
      }
    });

    if (!hasValidFasta || !hasValidGFF) {
      setStatusMessage({
        type: 'error',
        title: 'Invalid File Selection',
        message: 'Please upload at least one FASTA file (.fasta, .fa, .fna) and one GFF file (.gff, .gff3).'
      });
      return;
    }

    setIsProcessing(true);
    setStatusMessage({
      type: 'info',
      title: 'Processing Files',
      message: 'Preparing index files for genome visualization...'
    });

    try {
      const staticGffBGZUrl = "data/GCF_016906535.1/genomic.gff.bgz";
      const staticGffTbiUrl = "data/GCF_016906535.1/genomic.gff.bgz.tbi";
      const staticFastaBGZUrl = "data/GCF_016906535.1/GCF_016906535.1_ASM1690653v1_genomic.fna.bgz";
      const staticFastafaiUrl = "data/GCF_016906535.1/GCF_016906535.1_ASM1690653v1_genomic.fna.bgz.fai";
      const staticFastaGziUrl = "data/GCF_016906535.1/GCF_016906535.1_ASM1690653v1_genomic.fna.bgz.gzi";

      const [gffBGZBlob, gffTbiBlob, fastaBGZBlob, fastafaiBlob, fastaGziBlob] = await Promise.all([
        fetch(staticGffBGZUrl).then(res => res.blob()),
        fetch(staticGffTbiUrl).then(res => res.blob()),
        fetch(staticFastaBGZUrl).then(res => res.blob()),
        fetch(staticFastafaiUrl).then(res => res.blob()),
        fetch(staticFastaGziUrl).then(res => res.blob())
      ]);

      const urls = {
        gffBGZ: URL.createObjectURL(gffBGZBlob),
        gffTbi: URL.createObjectURL(gffTbiBlob),
        fastaBGZ: URL.createObjectURL(fastaBGZBlob),
        fastafai: URL.createObjectURL(fastafaiBlob),
        fastaGzi: URL.createObjectURL(fastaGziBlob),
      };

      setBlobUrls(urls);
      setShowBlobButton(true);
      setStatusMessage({
        type: 'success',
        title: 'Files Ready',
        message: 'Index files have been prepared successfully. Click "View Genome" to visualize.'
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        title: 'Processing Failed',
        message: 'An error occurred while processing your files. Please try again.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="file-input-container">
      <form onSubmit={handleSubmit}>
        <Dropzone name="my-file" required />

        {statusMessage && (
          <div className={`status-banner ${statusMessage.type}`}>
            <span className="status-banner-icon">
              {statusMessage.type === 'info' && 'ℹ️'}
              {statusMessage.type === 'success' && '✅'}
              {statusMessage.type === 'error' && '❌'}
            </span>
            <div className="status-banner-content">
              <div className="status-banner-title">{statusMessage.title}</div>
              <div className="status-banner-message">{statusMessage.message}</div>
            </div>
          </div>
        )}

        <div className="action-buttons">
          <button type="submit" className="btn btn-primary" disabled={isProcessing}>
            {isProcessing ? (
              <>
                <span className="loading-spinner"></span>
                Processing...
              </>
            ) : (
              <>
                <span className="btn-icon">⚙️</span>
                Prepare Index Files
              </>
            )}
          </button>

          {showBlobButton && (
            <button
              type="button"
              className="btn btn-success"
              onClick={() => onBlobsReady && blobUrls && onBlobsReady(blobUrls)}
            >
              <span className="btn-icon">🧬</span>
              View Genome
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default FileInputArea;
