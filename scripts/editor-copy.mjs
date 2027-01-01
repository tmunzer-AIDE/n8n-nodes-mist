// Compare whole words, including the scope. Keep qualifiers that distinguish related targets.
const words = text => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  .map(word => word.replace(/ies$/, 'y').replace(/s$/, '')).join(' ');

export function dropdownLabels(operations, rules = [], strict = false) {
  const labels = new Map(), seen = new Set(), used = new Set();
  for (const op of operations) {
    const match = /^(Create Or Update|\S+) (.+)$/i.exec(op.name);
    let name = op.name;
    if (match && words(match[2]) === words(op.resource)) {
      const verb = match[1];
      const choices = rules.filter(rule => rule.verb === verb &&
        (rule.resource === op.resource || rule.resource === op.resource.split(':')[1]));
      if (choices.length > 1) throw Error('Ambiguous action label for ' + op.id);
      if (choices.length) {
        const rule = choices[0];
        if (!rule.label?.trim()) throw Error('Empty action label for ' + op.id);
        used.add(rule);
        name = rule.label;
      } else name = verb;
    }
    const key = op.resource + '/' + name.toLowerCase();
    if (seen.has(key)) throw Error('Duplicate operation label ' + key);
    seen.add(key);
    labels.set(op.id, name);
  }
  if (strict && used.size !== rules.length) throw Error('Unused action label override');
  return labels;
}

export function confirmationHint(effect) {
  const action = effect === 'registration' ? 'May return onboarding commands or credentials.'
    : effect === 'integrationTest' ? 'May test an external connection.' : 'Can change Mist data.';
  return action + ' Recheck the target after any input change. Disable Retry On Fail.';
}

// Keep the full generated guidance in help. Choose the most useful inline cue from the lookup contract.
export function compactSelector(field, lookup, ref) {
  if (!field.hint || field.hint.length <= 120) return;
  if (!field.description?.includes(field.hint)) field.description = [field.description, field.hint].filter(Boolean).join(' ');
  const observed = lookup.observed;
  if (lookup.reviewed?.inventory) {
    field.hint = lookup.reviewed.inventory.require
      ? 'Choose FPC0 from site switches without reported VC membership. Verify model and site compatibility. Up to 500 records.'
      : 'Physical FPC0 MACs from up to 500 switch records. Use By ID if inventory is unavailable.';
  } else if (lookup.assignmentSources) {
    field.hint = 'IDs in use in this organization, up to 500 records per source. Use By ID for unlisted values.';
  } else if (lookup.eligibility) {
    const scope = lookup.eligibility.mode === 'privileges'
      ? 'Requires explicit admin access in both organizations' : lookup.hint;
    field.hint = 'For ' + ref.condition.equals + ' only. ' + scope + '. Mist checks license eligibility.';
  } else if (lookup.modelFilter) {
    field.hint = 'Select one ' + ref.itemName + '. Statistics can omit devices. Use By ID if needed.';
  } else if (lookup.interfaces) {
    field.hint = lookup.hint + ' Results may be incomplete. Use By ID for others.';
  } else if (observed) {
    const variant = observed.variant ? ' For ' + observed.variant.key + '=' + observed.variant.value + ' only.' : '';
    const scope = observed.pathFilters ? ' Reselect after changing clients.' : '';
    field.hint = (observed.assignment ? 'Assignments' : 'Suggestions') + ' from up to ' + observed.limit +
      ' records may be incomplete.' + variant + scope + ' Use By ID for others.';
  } else if (lookup.statistics) {
    field.hint = 'Statistics can omit configured devices. Use By ID if needed. Review selections after a parent change.';
  } else {
    const source = lookup.dependent ? 'Select ' + lookup.dependent.parent + ' in this ' + (lookup.dependent.container ? 'form' : 'row') + ' first.'
      : lookup.kind === 'currentScalar' ? 'Saved IDs only. Use By ID for others.'
      : lookup.existingOnly ? 'Saved mappings only. Use By ID for others.'
      : ref.context === 'pathSite' ? 'Selected site.'
      : ref.context === 'siteOrganization' ? 'Selected site’s organization.'
      : ref.context === 'pathOrganization' ? 'Action organization or credential fallback.'
      : undefined;
    if (!source) throw Error('Review long selector hint for ' + lookup.lookupId);
    field.hint = source + ' Recheck after a parent change.' + (ref.nullable ? ' Use JSON or an expression for null.' : '');
  }
}

export function checkHints(fields) {
  for (const field of fields) {
    if (field.hint?.length > 120) throw Error('Long hint for ' + field.name + ': ' + field.hint);
    if (field.options) checkHints(field.options);
    if (field.values) checkHints(field.values);
  }
}
