const HTML_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

export function safeUrl(value) {
  const candidate = String(value ?? '').trim();
  if (!candidate || /[\u0000-\u001f\u007f]/.test(candidate)) return null;

  if (/^(?:\.\.?\/|\/|#|\?)/.test(candidate)) return candidate;

  try {
    const parsed = new URL(candidate, 'https://morrow.invalid/');
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      if (parsed.username || parsed.password) return null;
      return candidate;
    }
    if (parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') return candidate;
  } catch {
    return null;
  }

  return null;
}

export function parseBackup(input) {
  let data;
  try {
    data = typeof input === 'string' ? JSON.parse(input) : input;
  } catch {
    throw new Error('The backup file is not valid JSON.');
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('The backup needs to be a Morrow data object.');
  }
  if (!Array.isArray(data.tasks)) throw new Error('The backup does not contain a task list.');
  if (data.tasks.some((task) => !task || typeof task !== 'object' || Array.isArray(task))) {
    throw new Error('One or more tasks in this backup are invalid.');
  }
  return data;
}
