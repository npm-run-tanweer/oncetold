/** 13 to 19 digits, with single spaces, hyphens or dots. */
const CARD_SHAPE =
  /(?<![\p{L}\p{Nd}.-])\p{Nd}(?:[ .-]?\p{Nd}){12,18}(?![\p{L}\p{Nd}-])/gu;

/** How card numbers of each company start, by length. */
const CARD_PATTERNS = [
  /^4(?:\d{12}|\d{15}|\d{18})$/, // Visa
  /^(?:5[1-5]\d{2}|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)\d{12}$/, // Mastercard
  /^3[47]\d{13}$/, // American Express
  /^(?:6011|64[4-9]\d|65\d{2})\d{12}$/, // Discover, RuPay
  /^(?:508[5-9]|60\d{2}|81\d{2}|82\d{2}|353\d|356\d)\d{12}$/, // RuPay
  /^35(?:2[89]|[3-8]\d)\d{12}$/, // JCB
  /^3(?:0[0-5]|[689]\d)\d{11}$/, // Diners Club
];

export function containsPaymentCard(text: string): boolean {
  return [...text.matchAll(CARD_SHAPE)].some(([match]) => {
    const digits = match.replaceAll(/[ .-]/g, "");
    return (
      CARD_PATTERNS.some((pattern) =>
        pattern.test(digits),
      ) && passesLuhnCheck(digits)
    );
  });
}

/** The check digit that every card number ends with. */
export function passesLuhnCheck(digits: string): boolean {
  let sum = 0;
  for (const [index, digit] of [...digits]
    .toReversed()
    .entries()) {
    const value = Number(digit) * (index % 2 === 1 ? 2 : 1);
    sum += value > 9 ? value - 9 : value;
  }
  return sum % 10 === 0;
}
