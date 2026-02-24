import React, { useRef } from "react";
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

const FileInputArea: React.FC = () => {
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
    };



    // const file = formData.get("my-file");

    // alert(file.name);
  };
  return (
    <form
      onSubmit={(e) => {
        handleSubmit(e);
      }}
    >
      <Dropzone name="my-file" required />
      <button type="submit">Submit</button>
    </form>
  );
};

export default FileInputArea;
