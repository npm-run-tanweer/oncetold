/** Some browsers read the file a moment after the click. */
const TIME_TO_READ = 60_000;

/** Hands a file to the browser's downloads. */
export function saveFile(
  content: Blob,
  fileName: string,
): void {
  const address = URL.createObjectURL(content);
  const link = document.createElement("a");
  link.href = address;
  link.download = fileName;
  link.click();
  setTimeout(
    () => URL.revokeObjectURL(address),
    TIME_TO_READ,
  );
}
