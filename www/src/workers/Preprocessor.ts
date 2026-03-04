interface BlobUrls {
  fastaBGZ: string;
  fastafai: string;
  fastaGzi: string;
  gffBGZ: string;
  gffCsi: string;
}

export class Preprocessor {
  private worker: Worker;

  constructor(worker: Worker) {
    this.worker = worker;
  }

  async processFiles(fastaFile: File, gffFile: File): Promise<void> {
    const wasm = await import('mgnify-wasm');
    await wasm.default();
    const indexGen = wasm.IndexGen.new(fastaFile, gffFile);

      const blobs = {
          fastaBGZ: indexGen.fasta_bgz_blob(),
          fastafai: indexGen.fasta_fai_blob(),
          fastaGzi: indexGen.fasta_gzi_blob(),
          gffBGZ:   indexGen.gff_bgz_blob(),
          gffCsi:   indexGen.gff_csi_blob(),
      };

    // const urls: BlobUrls = {
    //   fastaBGZ: URL.createObjectURL(indexGen.fasta_bgz_blob()),
    //   fastafai: URL.createObjectURL(indexGen.fasta_fai_blob()),
    //   fastaGzi: URL.createObjectURL(indexGen.fasta_gzi_blob()),
    //   gffBGZ:   URL.createObjectURL(indexGen.gff_bgz_blob()),
    //   gffCsi:   URL.createObjectURL(indexGen.gff_csi_blob()),
    // };

    // this.worker.postMessage(urls);
    this.worker.postMessage(blobs);
  }
}
