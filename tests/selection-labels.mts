import assert from 'node:assert/strict';

// Check the scope suffix separately from the existing safe-label assertions.
export function scopedLabels<T extends { name: string }>(results: T[]) {
  return results.map(row => {
    const suffix = / \[Mist#[a-f0-9]{12}\]$/;
    assert.match(row.name, suffix);
    return { ...row, name: row.name.replace(suffix, '') };
  });
}
