export interface PasswordOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeSimilar?: boolean;
  excludeAmbiguous?: boolean;
}

/** Generate a random password. At least one character type must be included. */
export function createPassword({
  length,
  includeUppercase,
  includeLowercase,
  includeNumbers,
  includeSymbols,
  excludeSimilar = false,
  excludeAmbiguous = false,
}: PasswordOptions): string {
  let charset = '';
  const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
  const numberChars = '0123456789';
  const symbolChars = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
  
  // Similar characters to exclude if option is selected
  const similarChars = 'il1Lo0O';
  // Ambiguous characters to exclude if option is selected
  const ambiguousChars = '{}[]()/\\\'"`~,;:.<>';

  if (includeUppercase) charset += uppercaseChars;
  if (includeLowercase) charset += lowercaseChars;
  if (includeNumbers) charset += numberChars;
  if (includeSymbols) charset += symbolChars;

  if (excludeSimilar) {
    for (const char of similarChars) {
      charset = charset.replace(new RegExp(char, 'g'), '');
    }
  }

  if (excludeAmbiguous) {
    for (const char of ambiguousChars) {
      charset = charset.replace(new RegExp('\\' + char, 'g'), '');
    }
  }

  let newPassword = '';
  const randomValues = new Uint32Array(length);
  window.crypto.getRandomValues(randomValues);
  
  for (let i = 0; i < length; i++) {
    newPassword += charset.charAt(randomValues[i] % charset.length);
  }

  // Ensure at least one character from each selected type
  let finalPassword = newPassword;
  
  if (includeUppercase && !/[A-Z]/.test(finalPassword)) {
    const pos = Math.floor(Math.random() * length);
    const randomChar = uppercaseChars.charAt(Math.floor(Math.random() * uppercaseChars.length));
    finalPassword = finalPassword.substring(0, pos) + randomChar + finalPassword.substring(pos + 1);
  }
  
  if (includeLowercase && !/[a-z]/.test(finalPassword)) {
    const pos = Math.floor(Math.random() * length);
    const randomChar = lowercaseChars.charAt(Math.floor(Math.random() * lowercaseChars.length));
    finalPassword = finalPassword.substring(0, pos) + randomChar + finalPassword.substring(pos + 1);
  }
  
  if (includeNumbers && !/[0-9]/.test(finalPassword)) {
    const pos = Math.floor(Math.random() * length);
    const randomChar = numberChars.charAt(Math.floor(Math.random() * numberChars.length));
    finalPassword = finalPassword.substring(0, pos) + randomChar + finalPassword.substring(pos + 1);
  }
  
  if (includeSymbols && !/[^A-Za-z0-9]/.test(finalPassword)) {
    const pos = Math.floor(Math.random() * length);
    const randomChar = symbolChars.charAt(Math.floor(Math.random() * symbolChars.length));
    finalPassword = finalPassword.substring(0, pos) + randomChar + finalPassword.substring(pos + 1);
  }

  return finalPassword;
}

/** Score a password from 0 to 100. */
export function measureStrength(password: string): number {
  if (!password) return 0;

  let strength = 0;
  
  // Length contribution (up to 40%)
  strength += Math.min(40, (password.length / 20) * 40);
  
  // Character set contribution (up to 40%)
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSymbols = /[^A-Za-z0-9]/.test(password);
  
  const charSetCount = [hasUpper, hasLower, hasNumbers, hasSymbols].filter(Boolean).length;
  strength += charSetCount * 10;
  
  // Variety contribution (up to 20%)
  const uniqueChars = new Set(password.split('')).size;
  const uniqueRatio = uniqueChars / password.length;
  strength += uniqueRatio * 20;

  return Math.min(100, Math.round(strength));
}

export function strengthLabel(strength: number): string {
  if (strength < 30) return 'Weak';
  if (strength < 60) return 'Fair';
  if (strength < 80) return 'Good';
  return 'Strong';
}
