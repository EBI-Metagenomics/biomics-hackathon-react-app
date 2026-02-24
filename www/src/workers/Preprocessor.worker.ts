import { Preprocessor } from './Preprocessor';

interface ProcessMessage {
  fastaFile: File;
  gffFile: File;
}

const ctx: Worker = self as unknown as Worker;
const preprocessor = new Preprocessor(ctx);

ctx.onmessage = (evt: MessageEvent<ProcessMessage>) => {
  const { fastaFile, gffFile } = evt.data;
  preprocessor.processFiles(fastaFile, gffFile);
};
