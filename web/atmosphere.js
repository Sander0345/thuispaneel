// Absolute module-relative URLs also resolve from a Home Assistant Cast receiver.
const asset = path => new URL('./media/' + path, import.meta.url).href;
const weights = [400, 500, 600, 700];
export const fontFamily = '"Thuis Poppins", Poppins, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const fontDocuments = new WeakSet();

/** Register local fonts at document scope, where a nested Shadow DOM can resolve them. */
export function installPoppins(doc = globalThis.document) {
  if (!doc || fontDocuments.has(doc)) return !!doc;
  const Face = doc.defaultView?.FontFace ?? globalThis.FontFace;
  const src = w => 'url("' + asset('fonts/poppins-' + w + '.woff2') + '") format("woff2")';
  if (typeof Face === 'function' && doc.fonts?.add) {
    for (const w of weights) {
      const face = new Face('Thuis Poppins', src(w), { weight: String(w), style: 'normal', display: 'swap' });
      doc.fonts.add(face);
    }
  } else if (doc.head && doc.createElement) {
    const css = doc.createElement('style');
    css.textContent = weights.map(w => '@font-face{font-family:"Thuis Poppins";font-weight:' + w +
      ';font-style:normal;font-display:swap;src:' + src(w) + '}').join('\n');
    doc.head.appendChild(css);
  } else {
    return false;
  }
  fontDocuments.add(doc);
  return true;
}

const photos = {
  clear: ['clear.webp', '50% 44%'], partial: ['partial.webp', '50% 36%'],
  clouds: ['clouds.webp', '50% 44%'], fog: ['fog.webp', '50% 46%'],
  rain: ['rain.webp', '50% 45%'], storm: ['storm.webp', '50% 39%'],
  snow: ['snow.webp', '50% 46%'], night: ['night.webp', '50% 36%']
};

/** WMO condition and time of day determine the actual photograph.
 *  Under cloud, fog or precipitation at night, retain the condition photo and darken it in CSS.
 *  The unknown state deliberately does not pretend the current sky is clear.
 */
export function atmosphere(weather) {
  const unknown = { kind: 'unknown', url: null, motion: 'none', position: '50% 50%', night: false };
  if (!weather || !Number.isInteger(weather.code)) return unknown;
  const c = weather.code, dark = weather.isDay === false || weather.isDay === 0;
  let kind;
  if (c === 0 || c === 1) kind = dark ? 'night' : c === 1 ? 'partial' : 'clear';
  else if (c === 2) kind = dark ? 'clouds' : 'partial';
  else if (c === 3) kind = 'clouds';
  else if (c === 45 || c === 48) kind = 'fog';
  else if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(c)) kind = 'rain';
  else if ([71,73,75,77,85,86].includes(c)) kind = 'snow';
  else if ([95,96,99].includes(c)) kind = 'storm';
  else return unknown;
  return { kind, url: asset('photos/' + photos[kind][0]), position: photos[kind][1], night: dark,
    motion: kind === 'rain' || kind === 'storm' ? 'rain' : kind === 'snow' ? 'snow' : 'none' };
}
