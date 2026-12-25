/**
 * Words that say nothing about what someone looks for.
 * They are left out of a search, unless nothing else is
 * left.
 */
const COMMON_WORDS = new Set(
  [
    "a an and any are as at be been but by can could did do does for from had has have how i if in into is it its me my of on or our please should so tell that the their them then there these they this to us was we were what when where which who whom why will with would you your",
    "है हैं था थे थी का के की को में से पर और या यह वह ये वे क्या कब कहाँ कौन कैसे हम मैं मेरा मेरी मेरे हमारा हमारी हमारे ने तो भी एक",
    "の は が を に へ と で も や か から まで です ます でした ました する して した いる ある この その あの 何 いつ どこ 誰 だれ なに",
  ].flatMap((words) => words.split(" ")),
);

export function isCommonWord(word: string): boolean {
  return COMMON_WORDS.has(word);
}
