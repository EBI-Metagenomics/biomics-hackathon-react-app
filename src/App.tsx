import { GeneViewer } from 'mgnify-jbrowse';
import { useState } from 'react';
import FileInputArea from './components/FileInputArea';
import Dropzone from 'react-dropzone';


function App() {
  // Define two example configs for GeneViewer
  const configA = {
    assembly: {
      name: import.meta.env.VITE_ASSEMBLY_NAME,
      fasta: {
        fastaUrl: import.meta.env.VITE_ANOTHA,
        faiUrl: import.meta.env.VITE_FASTA_FAI_URL,
        gziUrl: import.meta.env.VITE_FASTA_GZI_URL,
      },
    },
    annotation: {
      name: 'Annotations',
      gff: {
        gffUrl: import.meta.env.VITE_GFF_BGZ_URL,
        tbiUrl: import.meta.env.VITE_GFF_TBI_URL,
      },
    },
    ui: {
      showLegends: true,
      showFeaturePanel: true,
      showGenesInViewTable: true,
      genesInViewTypes: ["gene"]
    },
  };

  // Example config B with different filepaths (change as needed)
  const configB = {
    assembly: {
      name: "Rhizoctonia solani",
      fasta: {
        fastaUrl: "http://localhost:5174/data/GCF_016906535.1/GCF_016906535.1_ASM1690653v1_genomic.fna.bgz",
        faiUrl: "http://localhost:5174/data/GCF_016906535.1/GCF_016906535.1_ASM1690653v1_genomic.fna.bgz.fai",
        gziUrl: "http://localhost:5174/data/GCF_016906535.1/GCF_016906535.1_ASM1690653v1_genomic.fna.bgz.gzi",
      },
    },
    annotation: {
      name: 'Other Annotations',
      gff: {
        gffUrl: "http://localhost:5174/data/GCF_016906535.1/genomic.gff.bgz",
        tbiUrl: "http://localhost:5174/data/GCF_016906535.1/genomic.gff.bgz.tbi",
      },
    },
    ui: {
      showLegends: true,
      showFeaturePanel: true,
      showGenesInViewTable: true,

    },
  };

  // State to track which config is active
  const [useConfigA, setUseConfigA] = useState(true);

  // Handler to toggle config
  const handleToggle = () => {
    setUseConfigA((prev) => !prev);
  };

  // Choose which config to use
  const currentConfig = useConfigA ? configA : configB;
  // Determine the name of the config to switch to
  const nextConfigName = useConfigA ? configB.assembly.name : configA.assembly.name;

  return (
    <div style={{ padding: 16 }}>
      <h1>Biomics Recap Demo</h1>
      {/* <Dropzone onDrop={acceptedFiles => console.log(acceptedFiles)}>
      {({getRootProps, getInputProps}) => (
        <section>
          <div {...getRootProps()}>
            <input {...getInputProps()} />
            <p>Drag 'n' drop some files here, or click to select files</p>
          </div>
        </section>
      )}
      </Dropzone> */}
      <FileInputArea /> 
      {/* Button to switch configs, label shows the next assembly name */}
      {/* <button onClick={handleToggle} style={{ marginBottom: 16 }}>
        Switch to {nextConfigName}
      </button> */}
      {/* Render GeneViewer with selected config */}
      {/* <GeneViewer
        assembly={currentConfig.assembly}
        annotation={currentConfig.annotation}
        ui={currentConfig.ui}
        heightPx={600}
      /> */}
    </div>
  );
}

export default App;