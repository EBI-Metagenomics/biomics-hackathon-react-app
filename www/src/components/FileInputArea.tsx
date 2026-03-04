import React, { useRef, useState } from "react";
import { useDropzone } from "react-dropzone";

const Dropzone: React.FC<any> = (props) => {
  const { required, name } = props;

  const hiddenInputRef = useRef(null);

  const { getRootProps, getInputProps, open, acceptedFiles } = useDropzone({
    onDrop: (incomingFiles) => {
      if (incomingFiles.length > 2) {
        alert("Please upload at most 2 files.");
        return;
      }
      if (hiddenInputRef.current) {
        // Note the specific way we need to munge the file into the hidden input
        // https://stackoverflow.com/a/68182158/1068446
        const dataTransfer = new DataTransfer();
        incomingFiles.forEach((v) => {
          dataTransfer.items.add(v);
        });
        hiddenInputRef.current.files = dataTransfer.files;
      }
    },
  });

  const files = acceptedFiles.map((file) => (
    <li key={file.path}>
      {file.path} - {file.size} bytes
    </li>
  ));

  return (
    <div className="container">
      <div {...getRootProps({ className: "dropzone" })}>
        {/*
          Add a hidden file input 
          Best to use opacity 0, so that the required validation message will appear on form submission
        */}
        <input
          type="file"
          name={name}
          required={required}
          style={{ opacity: 0 }}
          ref={hiddenInputRef}
          multiple
        />
        <input {...getInputProps()} />
        <p>Drag 'n' drop some files here</p>
        <button type="button" onClick={open}>
          Open File Dialog
        </button>
      </div>
      <aside>
        <h4>Files</h4>
        <ul>{files}</ul>
      </aside>
    </div>
  );
};

const FileInputArea: React.FC<{ onBlobsReady?: (urls: any) => void }> = ({ onBlobsReady }) => {
  const [showBlobButton, setShowBlobButton] = useState(false);
  const [blobUrls, setBlobUrls] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const files = formData.getAll("my-file") as File[];

    const acceptedFastaExt = [".fasta", ".fa", ".fna"];
    const acceptedGFFExt = [".gff", ".gff3"];
    let fastaFile: File | null = null;
    let gffFile: File | null = null;

    files.forEach((file) => {
      const fileExt = file.name.substring(file.name.lastIndexOf("."));
      if (acceptedFastaExt.includes(fileExt)) {
        fastaFile = file;
      } else if (acceptedGFFExt.includes(fileExt)) {
        gffFile = file;
      }
    });

    if (!fastaFile || !gffFile) {
      alert("Please upload at least one FASTA file and one GFF file.");
      return;
    }

    setIsProcessing(true);

    const worker = new Worker(
      new URL('../workers/Preprocessor.worker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (evt) => {
        const blobs = evt.data;
        console.log('BLOBS ', blobs);
        const urls = {
            fastaBGZ: URL.createObjectURL(blobs.fastaBGZ),
            fastafai: URL.createObjectURL(blobs.fastafai),
            fastaGzi: URL.createObjectURL(blobs.fastaGzi),
            gffBGZ:   URL.createObjectURL(blobs.gffBGZ),
            gffCsi:   URL.createObjectURL(blobs.gffCsi),
        };

      // setBlobUrls(evt.data);
      setBlobUrls(urls);
      setShowBlobButton(true);
      setIsProcessing(false);
      worker.terminate();
    };

    worker.postMessage({ fastaFile, gffFile });
  };


  return (
    <form onSubmit={handleSubmit}>
      <Dropzone name="my-file" required />
      <button type="submit" disabled={isProcessing}>Submit (Prepare Index files)</button>
      {isProcessing && <span style={{ marginLeft: 12 }}>Processing... this may take a moment.</span>}
      {showBlobButton && (
        <button
          type="button"
          style={{ marginLeft: 12 }}
          onClick={() => onBlobsReady && blobUrls && onBlobsReady(blobUrls)}
        >
          JBrowse Genome!
        </button>
      )}
    </form>
  );
};

export default FileInputArea;
