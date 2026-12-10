/** Dekodiert eine SGF-Datei: UTF-8, sonst angegebenes CA, sonst Latin-1 (Windows-1252). */
export function decodeSgf(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    // weiter mit CA oder Latin-1
  }
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 4000));
  const charset = /CA\[([^\]]*)\]/i.exec(head)?.[1]?.trim();
  if (charset) {
    try {
      return new TextDecoder(charset, { fatal: true }).decode(bytes);
    } catch {
      // unbekannter oder falscher Zeichensatz
    }
  }
  return new TextDecoder('windows-1252').decode(bytes);
}
