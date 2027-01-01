/** C0 is always excluded. Only protocols that also forbid DEL opt in. */
export function hasControlCharacters(value: string, includeDelete = false): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code < 32 || (includeDelete && code === 127)) return true;
  }
  return false;
}
