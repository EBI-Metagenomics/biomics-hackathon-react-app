interface BlobUrls {
  fastaBGZ: string;
  fastafai: string;
  fastaGzi: string;
  gffBGZ: string;
  gffTbi: string;
}

export class Preprocessor {
  private worker: Worker;

  constructor(worker: Worker) {
    this.worker = worker;
  }

  async processFiles(fastaFile: File, gffFile: File): Promise<void> {
    const wasm = await import('mgnify-wasm');
    const indexGen = wasm.IndexGen.new(fastaFile, gffFile);

    const urls: BlobUrls = {
      fastaBGZ: URL.createObjectURL(indexGen.fasta_bgz_blob()),
      fastafai: URL.createObjectURL(indexGen.fasta_fai_blob()),
      fastaGzi: URL.createObjectURL(indexGen.fasta_gzi_blob()),
      gffBGZ:   URL.createObjectURL(indexGen.gff_bgz_blob()),
      gffTbi:   URL.createObjectURL(indexGen.gff_tbi_blob()),
    };

    this.worker.postMessage(urls);
  }
}
