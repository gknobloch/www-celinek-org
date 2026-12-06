import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  // load footer as fragment
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/footer';
  const fragment = await loadFragment(footerPath);

  // decorate footer DOM
  block.textContent = '';
  const footer = document.createElement('div');
  while (fragment.firstElementChild) footer.append(fragment.firstElementChild);

  // links to other sites open in a new tab
  footer.querySelectorAll('a[href]').forEach((a) => {
    if (!/^https?:$/.test(a.protocol) || a.hostname === window.location.hostname) return;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });

  // icon-only links (social icons) get an accessible name from their icon
  footer.querySelectorAll('a').forEach((a) => {
    const icon = a.querySelector('.icon');
    if (!icon || a.textContent.trim() || a.getAttribute('aria-label')) return;
    const name = [...icon.classList].find((c) => c.startsWith('icon-'))?.slice(5);
    if (!name) return;
    const label = name.charAt(0).toUpperCase() + name.slice(1);
    a.setAttribute('aria-label', a.target === '_blank' ? `${label} (nouvel onglet)` : label);
    // the icon is drawn as a mask in the link's own color (white, gold on hover)
    const img = icon.querySelector('img');
    if (img) icon.style.setProperty('--icon-url', `url("${img.src}")`);
  });

  // list items or paragraphs that hold only a social icon link → their own list, pushed right
  const socialItems = [...footer.querySelectorAll('li, p')]
    .filter((el) => !el.textContent.trim() && el.querySelector(':scope > a .icon'));
  if (socialItems.length) {
    const social = document.createElement('ul');
    social.className = 'footer-social';
    const first = socialItems[0];
    (first.tagName === 'LI' ? first.parentElement : first).after(social);
    socialItems.forEach((el) => {
      const a = el.querySelector(':scope > a');
      a.classList.remove('button');
      const li = document.createElement('li');
      li.append(a);
      social.append(li);
      el.remove();
    });
  }

  block.append(footer);
}
