/**
 * Form — one row per field: `Label | type` (email, text, select, button).
 * Buttons split the form into steps, like gartner.com's newsletter sign-up:
 *   step 1: fields up to the first button ("Continue")
 *   step 2: fields up to the next button ("Subscribe"); a "Back" button returns.
 * Headings authored after the block become its states (by heading text):
 *   the paragraph right after the block → step-1 terms
 *   #### Newsletter …        → step-2 intro / consent / terms
 *   #### Success! …          → shown after submit
 *   #### Error! …            → shown if submit fails
 * There is no backend here — submit just shows the success state.
 */
const OPTIONS = {
  'person type': ['Gartner client', 'Not a client', 'Gartner employee'],
  country: ['United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'India', 'Japan', 'Australia', 'Other'],
  'job function': ['Information Technology', 'Finance', 'Human Resources', 'Marketing', 'Sales', 'Supply Chain', 'Legal & Compliance', 'Other'],
  'job role': ['C-Suite / Executive', 'Vice President', 'Director', 'Manager', 'Individual Contributor', 'Other'],
};

let uid = 0;

function field(label, type) {
  uid += 1;
  const id = `form-${uid}`;
  const name = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const wrap = document.createElement('div');
  wrap.className = `form-field form-${type}`;
  const lab = document.createElement('label');
  lab.htmlFor = id;
  lab.textContent = label;
  let input;
  if (type === 'select') {
    input = document.createElement('select');
    input.innerHTML = '<option value="">Select</option>';
    (OPTIONS[label.toLowerCase()] || []).forEach((o) => input.add(new Option(o, o)));
  } else {
    input = document.createElement('input');
    input.type = type;
    if (type === 'email') input.autocomplete = 'email';
  }
  input.id = id;
  input.name = name;
  input.required = true;
  wrap.append(lab, input);
  return wrap;
}

// Split the default content that follows the block into named state groups.
function collectStates(el) {
  const after = el.closest('.block-content')?.nextElementSibling;
  const states = { terms: [], newsletter: [], success: [], error: [] };
  if (!after?.classList.contains('default-content')) return states;
  let key = 'terms';
  [...after.children].forEach((node) => {
    if (/^H[1-6]$/.test(node.tagName)) {
      const t = node.textContent.toLowerCase();
      if (t.startsWith('success')) key = 'success';
      else if (t.startsWith('error')) key = 'error';
      else key = 'newsletter';
    }
    states[key].push(node);
  });
  states.container = after;
  return states;
}

function group(className, nodes) {
  const div = document.createElement('div');
  div.className = className;
  div.append(...nodes);
  return div;
}

/**
 * gartner.com sets the newsletter beside the insights list. When the section
 * right before this one holds an insights `cards` block, move this section's
 * content into it as a right-hand panel (the authored section is left empty).
 */
function nestleBesideInsights(el) {
  const section = el.closest('.section');
  const prev = section?.previousElementSibling;
  if (!prev?.querySelector('.cards:not(.tiles, .conferences, .plain)')) return;
  const aside = document.createElement('aside');
  aside.className = 'newsletter-panel';
  aside.append(...section.children);
  prev.append(aside);
  prev.classList.add('has-newsletter');
  section.remove();
}

export default function init(el) {
  const rows = [...el.children].map((row) => [...row.children].map((c) => c.textContent.trim()));
  const states = collectStates(el);
  const form = document.createElement('form');
  form.noValidate = false;
  const steps = [document.createElement('div')];
  steps[0].className = 'form-step';

  rows.forEach(([label, type = 'text']) => {
    const kind = type.toLowerCase();
    if (kind === 'button') {
      const btn = document.createElement('button');
      btn.textContent = label;
      const isBack = /^back$/i.test(label);
      btn.type = isBack ? 'button' : 'submit';
      btn.className = isBack ? 'form-back' : 'form-submit';
      if (isBack) steps[steps.length - 1].prepend(btn);
      else {
        steps[steps.length - 1].append(btn);
        const next = document.createElement('div');
        next.className = 'form-step';
        steps.push(next);
      }
      return;
    }
    steps[steps.length - 1].append(field(label, kind));
  });
  const realSteps = steps.filter((s) => s.children.length);
  if (states.terms.length) realSteps[0].append(group('form-note', states.terms));
  if (realSteps[1] && states.newsletter.length) {
    realSteps[1].prepend(group('form-intro', states.newsletter));
  }
  realSteps.forEach((s, i) => { s.hidden = i > 0; });

  const success = group('form-state form-success', states.success);
  const error = group('form-state form-error', states.error);
  success.hidden = true;
  error.hidden = true;
  success.setAttribute('role', 'status');

  let current = 0;
  const show = (i) => {
    realSteps.forEach((s, idx) => { s.hidden = idx !== i; });
    current = i;
    realSteps[i].querySelector('input, select')?.focus();
  };
  form.addEventListener('click', (e) => {
    if (e.target.closest('.form-back')) show(Math.max(0, current - 1));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = realSteps[current].querySelectorAll('input, select');
    if (![...fields].every((f) => f.reportValidity())) return;
    if (current < realSteps.length - 1) {
      show(current + 1);
      return;
    }
    realSteps.forEach((s) => { s.hidden = true; });
    success.hidden = false;
  });

  form.append(...realSteps, success, error);
  el.replaceChildren(form);
  // the authored states now live in the form; drop their emptied wrapper
  if (states.container && !states.container.children.length) states.container.remove();
  nestleBesideInsights(el);
}
