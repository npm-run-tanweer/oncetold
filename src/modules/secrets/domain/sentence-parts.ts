/**
 * What can stand between the word "password" and the
 * password: "for the staging server", "is now".
 */

/** "for the staging server", with up to eight words. */
export const PURPOSE = String.raw`(?:\s+(?:for|of|on|at|to|in|from|with)(?:\s+[^\s.,;:!?=]+){1,8}?)?`;

/** The longer ones first: "is" also starts "is now". */
export const LINK = String.raw`(?:\s+(?:(?:was|is|has been|got)\s+(?:changed|set|reset|updated)\s+to|is\s+now|now\s+is|is|was|ist|est|es|है)\s+|\s*(?:=|:|->)\s*)`;
