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

  const handleSubmit = (e) => {
    e.preventDefault();
    // Now get the form data as you regularly would
    const formData = new FormData(e.currentTarget);
    const files = formData.getAll("my-file");

    const acceptedFastaExt = [".fasta", ".fa", ".fna"];
    const acceptedGFFExt = [".gff", ".gff3"];
    let hasValidFasta = false;
    let hasValidGFF = false;
    let validationPassed = false;

    files.forEach((file) => {
      const fileExt = file.name.substring(file.name.lastIndexOf("."));
      if (acceptedFastaExt.includes(fileExt)) {
        hasValidFasta = true;
      } else if (acceptedGFFExt.includes(fileExt)) {
        hasValidGFF = true;
      }
    });

    if (hasValidFasta && hasValidGFF) {
      validationPassed = true;
    }

    if (!validationPassed) {
      alert("Please upload at least one FASTA file and one GFF file.");
      return;
    }

    // If validation passed, you can proceed with further processing of the files
    // WASM to create index files and return as 1 blob per generated file

    // placeholder
    const staticGffBGZUrl = "data/GCF_016906535.1/genomic.gff.bgz";
    const staticGffTbiUrl = "data/GCF_016906535.1/genomic.gff.bgz.tbi";
    const staticFastaBGZUrl = "data/GCF_016906535.1/GCF_016906535.1_ASM1690653v1_genomic.fna.bgz";
    const staticFastafaiUrl = "data/GCF_016906535.1/GCF_016906535.1_ASM1690653v1_genomic.fna.bgz.fai";
    const staticFastaGziUrl = "data/GCF_016906535.1/GCF_016906535.1_ASM1690653v1_genomic.fna.bgz.gzi";

    Promise.all([
      fetch(staticGffBGZUrl).then(res => res.blob()),
      fetch(staticGffTbiUrl).then(res => res.blob()),
      fetch(staticFastaBGZUrl).then(res => res.blob()),
      fetch(staticFastafaiUrl).then(res => res.blob()),
      fetch(staticFastaGziUrl).then(res => res.blob())
    ]).then(([gffBGZBlob, gffTbiBlob, fastaBGZBlob, fastafaiBlob, fastaGziBlob]) => {
      const urls = {
        gffBGZ: URL.createObjectURL(gffBGZBlob),
        gffTbi: URL.createObjectURL(gffTbiBlob),
        fastaBGZ: URL.createObjectURL(fastaBGZBlob),
        fastafai: URL.createObjectURL(fastafaiBlob),
        fastaGzi: URL.createObjectURL(fastaGziBlob),
      };
      setBlobUrls(urls);
      setShowBlobButton(true); // Show the button after blobs are ready
    });
  };


  return (
    <form onSubmit={handleSubmit}>
      <Dropzone name="my-file" required />
      <button type="submit">Submit (Prepare Index files)</button>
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
