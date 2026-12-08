// Import only for side-effects
if (!URL.parse) {
  URL.parse = function(url) {
    try {
      return new URL(url);
    } catch (e) {
      throw new Error('Invalid URL');
    }
  };
}

// crypto.randomUUID only exists in secure contexts (HTTPS or localhost), so a
// client served over plain HTTP from any other host throws on every event that
// needs an EventID. getRandomValues is available in every context.
if (globalThis.crypto && typeof globalThis.crypto.randomUUID !== 'function') {
  globalThis.crypto.randomUUID = () =>
    '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
      (c ^ (globalThis.crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
    );
}

export default {};
