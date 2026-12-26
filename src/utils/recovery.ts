import { generateMnemonic, validateMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english';

/** Twelve random words from the standard BIP39 list: 128 bits, with a built-in typo check. */
export const createRecoveryPhrase = () => generateMnemonic(wordlist, 128);

/** Forgive capitals, line breaks, commas and copied numbering ("1. apple"). */
export const normalizePhrase = (input: string) => (input.toLowerCase().match(/[a-z]+/g) ?? []).join(' ');

/** Catches misspelt, missing and swapped words before trying to open anything. */
export const isValidPhrase = (phrase: string) => validateMnemonic(phrase, wordlist);
