import { MAX_DIGITS, MYTH_NAMES_PREFIX, MYTH_NAMES_SUFFIX } from "../constants";
import { ValidationResult } from "../types";

export const generateSecretNumber = (): string => {
  const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
  let secret = "";
  // Fisher-Yates shuffle for first digit (1-9)
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  
  // We need 4 unique digits. 
  // Note: 0 is excluded based on prompt "There are no zeroes".
  return digits.slice(0, MAX_DIGITS).join("");
};

export const generateRoomId = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const generateRoomName = (): string => {
  const prefix = MYTH_NAMES_PREFIX[Math.floor(Math.random() * MYTH_NAMES_PREFIX.length)];
  const suffix = MYTH_NAMES_SUFFIX[Math.floor(Math.random() * MYTH_NAMES_SUFFIX.length)];
  return `${prefix} ${suffix}`;
};

export const validateInput = (input: string): ValidationResult => {
  if (input.length !== MAX_DIGITS) {
    return { isValid: false, message: `Number must be exactly ${MAX_DIGITS} digits.` };
  }
  if (!/^\d+$/.test(input)) {
    return { isValid: false, message: "Input must contain only numbers." };
  }
  if (input.includes('0')) {
    return { isValid: false, message: "Number cannot contain zero (0)." };
  }
  
  const uniqueDigits = new Set(input.split(''));
  if (uniqueDigits.size !== MAX_DIGITS) {
    return { isValid: false, message: "Digits must be unique. No repeats allowed." };
  }

  return { isValid: true, message: "" };
};

export const calculateScore = (guess: string, secret: string) => {
  let count = 0; // Correct digit, wrong place (Cows) + Correct digit, correct place (Bulls)
  let position = 0; // Correct digit, correct place (Bulls)

  const guessArr = guess.split('');
  const secretArr = secret.split('');

  // Calculate Matches (Count)
  guessArr.forEach(digit => {
    if (secret.includes(digit)) {
      count++;
    }
  });

  // Calculate Exact Positions
  guessArr.forEach((digit, index) => {
    if (digit === secretArr[index]) {
      position++;
    }
  });

  return { count, position };
};
