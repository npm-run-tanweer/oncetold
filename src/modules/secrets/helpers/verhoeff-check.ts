/** Tables of the Verhoeff check, which Aadhaar uses. */
const MULTIPLICATION = [
  "0123456789",
  "1234067895",
  "2340178956",
  "3401289567",
  "4012395678",
  "5987604321",
  "6598710432",
  "7659821043",
  "8765932104",
  "9876543210",
];
const PERMUTATION = [
  "0123456789",
  "1576283094",
  "5803796142",
  "8916043527",
  "9453126870",
  "4286573901",
  "2793806415",
  "7046913258",
];

export function passesVerhoeffCheck(
  digits: string,
): boolean {
  let checksum = 0;
  for (const [index, digit] of [...digits]
    .toReversed()
    .entries()) {
    const permutedDigit = readTable(
      PERMUTATION,
      index % PERMUTATION.length,
      Number(digit),
    );
    checksum = readTable(
      MULTIPLICATION,
      checksum,
      permutedDigit,
    );
  }
  return checksum === 0;
}

function readTable(
  table: string[],
  row: number,
  column: number,
): number {
  return Number(table[row]?.[column]);
}
