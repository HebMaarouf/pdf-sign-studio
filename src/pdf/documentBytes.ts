// The original PDF bytes are kept outside Redux: they are large and not serializable.
// They are only needed again when exporting the signed file.
let currentBytes: Uint8Array | null = null;

export const setDocumentBytes = (bytes: Uint8Array) => {
   currentBytes = bytes;
};

export const getDocumentBytes = () => currentBytes;
