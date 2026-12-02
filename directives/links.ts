import { escapeAttribute, escapeHtml, htmlTemplate, type DirectiveHandler } from '@doidor/markbook-core';

const render = htmlTemplate(new URL('./links.html', import.meta.url));

// Used only if the directive is written as bare `::links` with no items.
const DEFAULT_LINKS = [
  { label: 'LinkedIn', icon: 'fab fa-linkedin', href: 'https://www.linkedin.com/in/your-handle/' },
  { label: 'GitHub', icon: 'fab fa-github', href: 'https://github.com/your-handle' },
  { label: 'HuggingFace', icon: 'fas fa-robot', href: 'https://huggingface.co/your-handle' },
  { label: 'Resume', icon: 'fas fa-file-lines', href: 'https://example.com/resume.pdf' },
  { label: 'Email', icon: 'fas fa-envelope', href: 'mailto:you@example.com' },
];

/**
 * ::links{items="LinkedIn^fab fa-linkedin^https://...|GitHub^fab fa-github^https://..."}
 * Renders the full links nav section. Each item is "label^icon^href"; items are
 * separated by "|". Falls back to DEFAULT_LINKS if no items attribute is given.
 *
 * Optional: label (default "Links"), icon (Font Awesome classes, or the name of
 * one of the ANIMATED_ICONS below; default is the animated chain icon) and id (default "links") - so the same settings-row list
 * can be reused for other sections, e.g.
 * ::links{id="projects" label="Projects" icon="fas fa-mobile-screen-button" items="..."}
 */
// Link glyph drawn as three stroked paths (two hooks + middle bar), coloured
// with the accent via currentColor.
const CHAIN_ICON = `    <svg class="chain-icon" viewBox="100 100 312 312" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="32" stroke-linecap="round">
        <path class="chain-icon-hook chain-icon-hook-top" d="M240 177 L276 141 A62 62 0 0 1 364 229 L334 259"/>
        <path class="chain-icon-hook chain-icon-hook-bottom" d="M272 335 L236 371 A62 62 0 0 1 148 283 L178 253"/>
        <path d="M196 316 L316 196"/>
      </g>
    </svg>`;

const TETRIS_ICON = `    <span class="tetris-icon" aria-hidden="true">
      <span class="tetris-piece tetris-pile"></span>
      <span class="tetris-piece tetris-t-side"></span>
      <span class="tetris-piece tetris-s"></span>
      <span class="tetris-piece tetris-t"></span>
    </span>`;

// Icons that need their own markup (multi-part CSS animations) rather than a single <i>.
const ANIMATED_ICONS: Record<string, string> = {
  'chain-icon': CHAIN_ICON,
  'tetris-icon': TETRIS_ICON,
};

export const links: DirectiveHandler = ({ attributes }) => {
  const label = attributes.label ?? 'Links';
  const id = attributes.id ?? 'links';
  const iconName = attributes.icon ?? 'chain-icon';
  const icon = ANIMATED_ICONS[iconName] ?? `    <i class="${escapeAttribute(iconName)}"></i>`;
  const raw = (attributes.items ?? '').trim();
  const LINKS = raw
    ? raw
        .split('|')
        .map(entry => entry.trim())
        .filter(Boolean)
        .map(entry => {
          const [label, icon, href] = entry.split('^').map(part => part.trim());
          return { label, icon, href };
        })
    : DEFAULT_LINKS;

  const items = LINKS.map(({ href, icon, label }) => {
    const ah = escapeAttribute(href);
    const ai = escapeAttribute(icon);
    const at = escapeAttribute(label);
    const target = href.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener noreferrer"';
    return `    <li><a href="${ah}" title="${at}"${target}><span class="link-main"><i class="${ai}"></i> <span class="label">${label}</span></span><i class="fas fa-chevron-right link-chevron"></i></a></li>`;
  }).join('\n');

  const mdItems = LINKS.map(({ href, label }) => `- [${label}](${href})`).join('\n');

  return {
    html: render({
      id: escapeAttribute(id),
      header: `${icon}\n    ${escapeHtml(label)}`,
      items,
    }),
    markdown: `## ${label}\n\n${mdItems}`,
  };
};
