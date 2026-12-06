import { safeUrl } from '../core/security.js';

const EVENT_NAMES = new Set(['click', 'change', 'input', 'keydown', 'submit']);
const NATIVE_INNER_HTML = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
const FORBIDDEN_TAGS = 'script,iframe,object,embed,base,meta,link,form';
const SAFE_STYLE_PROPERTIES = new Set([
  'align-items',
  'background',
  'border',
  'border-radius',
  'color',
  'cursor',
  'display',
  'flex',
  'gap',
  'height',
  'justify-content',
  'margin',
  'margin-left',
  'margin-top',
  'max-width',
  'min-height',
  'outline',
  'padding',
  'position',
  'resize',
  'right',
  'text-align',
  'text-decoration',
  'top',
  'width',
  'z-index',
]);

function escapeAttribute(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function moveInlineAttributes(markup) {
  return String(markup)
    .replace(/\s(on[a-z]+)\s*=\s*("([^"]*)"|'([^']*)')/gi, (_match, eventName, _quoted, doubleValue, singleValue) => {
      const event = eventName.slice(2).toLowerCase();
      if (!EVENT_NAMES.has(event)) return '';
      return ' data-morrow-action-' + event + '="' + escapeAttribute(doubleValue ?? singleValue ?? '') + '"';
    })
    .replace(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/gi, (_match, _quoted, doubleValue, singleValue) => {
      return ' data-morrow-style="' + escapeAttribute(doubleValue ?? singleValue ?? '') + '"';
    });
}

function styleClass(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return 'u-s' + (hash >>> 0).toString(36);
}

function applyLocalStyle(element) {
  const value = element.getAttribute('data-morrow-style');
  element.removeAttribute('data-morrow-style');
  if (!value || value.includes('${')) return;
  const declarations = value.split(';').filter(Boolean);
  if (!declarations.length) return;
  const safe = declarations.every((declaration) => {
    const separator = declaration.indexOf(':');
    if (separator < 1) return false;
    const property = declaration.slice(0, separator).trim().toLowerCase();
    const content = declaration.slice(separator + 1).trim();
    return (
      SAFE_STYLE_PROPERTIES.has(property) &&
      !!content &&
      !/url\s*\(|expression\s*\(|javascript:|@import|behavior\s*:/i.test(content) &&
      /^[\w\s#.,%()+\-:'"/]+$/.test(content)
    );
  });
  if (safe) element.classList.add(styleClass(value));
}

function prepareTree(fragment) {
  fragment.querySelectorAll(FORBIDDEN_TAGS).forEach((element) => element.remove());
  fragment.querySelectorAll('*').forEach((element) => {
    Array.from(element.attributes).forEach((attribute) => {
      if (/^on/i.test(attribute.name)) {
        const event = attribute.name.slice(2).toLowerCase();
        if (EVENT_NAMES.has(event)) element.setAttribute('data-morrow-action-' + event, attribute.value);
        element.removeAttribute(attribute.name);
      }
      if (['href', 'src', 'action', 'formaction', 'poster', 'xlink:href'].includes(attribute.name.toLowerCase())) {
        const url = safeUrl(attribute.value);
        if (!url) element.removeAttribute(attribute.name);
        else element.setAttribute(attribute.name, url);
      }
    });
    applyLocalStyle(element);
    if (element.getAttribute('target') === '_blank') {
      const rel = new Set((element.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
      rel.add('noopener');
      rel.add('noreferrer');
      element.setAttribute('rel', Array.from(rel).join(' '));
    }
  });
}

function fragmentFromMarkup(markup) {
  const template = document.createElement('template');
  NATIVE_INNER_HTML.set.call(template, moveInlineAttributes(markup));
  prepareTree(template.content);
  return template.content;
}

export function renderHtml(target, markup) {
  target.replaceChildren(fragmentFromMarkup(markup).cloneNode(true));
}

export function insertHtml(target, position, markup) {
  const fragment = fragmentFromMarkup(markup);
  const method = position === 'beforebegin' ? 'before' : position === 'afterend' ? 'after' : null;
  if (method) target[method](fragment.cloneNode(true));
  else if (position === 'afterbegin') target.prepend(fragment.cloneNode(true));
  else target.append(fragment.cloneNode(true));
  const inserted = position === 'afterbegin' ? target.firstElementChild : target.lastElementChild;
  return inserted;
}

export function installLegacyRenderBridge() {
  const innerHtml = NATIVE_INNER_HTML;
  const insertAdjacentHtml = Element.prototype.insertAdjacentHTML;
  Object.defineProperty(Element.prototype, 'innerHTML', {
    configurable: true,
    enumerable: innerHtml.enumerable,
    get: innerHtml.get,
    set(markup) {
      const screenMarkup =
        this.id === 'content' && typeof window.MorrowRender?.decorateScreen === 'function'
          ? window.MorrowRender.decorateScreen(String(markup))
          : markup;
      if (this instanceof HTMLTemplateElement) {
        innerHtml.set.call(this, moveInlineAttributes(screenMarkup));
        prepareTree(this.content);
        return;
      }
      this.replaceChildren(fragmentFromMarkup(screenMarkup).cloneNode(true));
    },
  });
  Element.prototype.insertAdjacentHTML = function (position, markup) {
    const normalizedPosition = String(position).toLowerCase();
    const fragment = fragmentFromMarkup(markup).cloneNode(true);
    if (normalizedPosition === 'beforebegin') this.before(fragment);
    else if (normalizedPosition === 'afterend') this.after(fragment);
    else if (normalizedPosition === 'afterbegin') this.prepend(fragment);
    else this.append(fragment);
  };
  return () => {
    Object.defineProperty(Element.prototype, 'innerHTML', innerHtml);
    Element.prototype.insertAdjacentHTML = insertAdjacentHtml;
  };
}

export function sanitizeExistingTree(root = document) {
  root.querySelectorAll('*').forEach((element) => {
    Array.from(element.attributes).forEach((attribute) => {
      if (/^on/i.test(attribute.name)) {
        const event = attribute.name.slice(2).toLowerCase();
        if (EVENT_NAMES.has(event)) element.setAttribute('data-morrow-action-' + event, attribute.value);
        element.removeAttribute(attribute.name);
      }
      if (attribute.name.toLowerCase() === 'style') {
        const declarations = attribute.value;
        element.removeAttribute('style');
        element.setAttribute('data-morrow-style', declarations);
        applyLocalStyle(element);
      }
      if (['href', 'src', 'action', 'formaction', 'poster', 'xlink:href'].includes(attribute.name.toLowerCase())) {
        const url = safeUrl(attribute.value);
        if (!url) element.removeAttribute(attribute.name);
      }
    });
  });
}
