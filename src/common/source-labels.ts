/** The source of everything a person does on the website. */
export const WEBSITE_LABEL = "Website";

const IMPORT_LABEL_START = "Import from ";

export function createImportLabel(
  assistantName: string,
): string {
  return `${IMPORT_LABEL_START}${assistantName}`;
}

export function isImportLabel(label: string): boolean {
  return label.startsWith(IMPORT_LABEL_START);
}
