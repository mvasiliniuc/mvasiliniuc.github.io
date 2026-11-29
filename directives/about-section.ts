import { escapeHtml, htmlTemplate, type DirectiveHandler } from '@doidor/markbook-core';

const render = htmlTemplate(new URL('./about-section.html', import.meta.url));

/**
 * ::about-section{text="First paragraph||Second paragraph"}
 * Leaf directive — renders the about section intro, one or more paragraphs
 * (split on "||", like about-item).
 */
export const aboutSection: DirectiveHandler = ({ attributes }) => {
  const paragraphs = (attributes.text ?? '')
    .split('||')
    .map(p => p.trim())
    .filter(Boolean);

  return {
    html: render({
      text: paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('\n'),
    }),
    markdown: paragraphs.join('\n\n'),
  };
};
