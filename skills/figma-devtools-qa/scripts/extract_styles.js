/**
 * extract_styles.js
 *
 * Inject this via Chrome DevTools MCP `evaluate_script` to extract
 * computed CSS values for one or more DOM elements.
 *
 * Usage: paste the entire script into evaluate_script, then call
 * window.__extractStyles() with your selectors config.
 *
 * Example call after injection:
 *   window.__extractStyles([
 *     { selector: '.hero-title', preset: 'text' },
 *     { selector: '.card',       preset: 'container' },
 *     { selector: '.hero-image', preset: 'image' },
 *   ])
 *
 * Or pass explicit props to override the preset:
 *   window.__extractStyles([
 *     { selector: '.btn', props: ['border-radius', 'background-color', 'color'] },
 *   ])
 */

window.__PRESETS = {
  container: [
    'gap', 'row-gap', 'column-gap',
    'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'border-radius',
    'border-top-left-radius', 'border-top-right-radius',
    'border-bottom-left-radius', 'border-bottom-right-radius',
    'border-width', 'border-color', 'border-style',
    'box-shadow',
    'background-color',
    'opacity',
    'width', 'height',
  ],
  text: [
    'font-size', 'font-weight', 'font-family',
    'line-height', 'letter-spacing',
    'color',
    'text-decoration', 'text-transform', 'text-align',
  ],
  surface: [
    'background-color', 'background-image',
    'border-radius',
    'border-top-left-radius', 'border-top-right-radius',
    'border-bottom-left-radius', 'border-bottom-right-radius',
    'box-shadow',
    'opacity',
    'width', 'height',
  ],
  image: [
    'width', 'height',
    'border-radius',
    'object-fit', 'aspect-ratio',
    'opacity',
  ],
};

window.__extractStyles = function (targets) {
  return targets.map(({ selector, preset, props }) => {
    const el = document.querySelector(selector);
    if (!el) return { selector, error: 'Element not found' };

    const resolvedProps = props || window.__PRESETS[preset];
    if (!resolvedProps) {
      return { selector, error: `Unknown preset "${preset}". Valid: ${Object.keys(window.__PRESETS).join(', ')}` };
    }

    const computed = getComputedStyle(el);
    const styles = {};

    resolvedProps.forEach(prop => {
      styles[prop] = computed.getPropertyValue(prop).trim();
    });

    const rect = el.getBoundingClientRect();
    return {
      selector,
      preset: preset || 'custom',
      styles,
      bounds: {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      },
    };
  });
};

'__extractStyles ready';
