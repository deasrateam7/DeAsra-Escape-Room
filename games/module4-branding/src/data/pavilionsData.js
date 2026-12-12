export let PAVILIONS_DATA = [];
export let CARNIVAL_METADATA = {};

export async function loadPavilionContent() {
  const response = await fetch(new URL('../../content.json', import.meta.url));
  if (!response.ok) {
    throw new Error(`Unable to load Personal Branding content: HTTP ${response.status}`);
  }

  const content = await response.json();
  if (!Array.isArray(content.pavilions) || !content.metadata || typeof content.metadata !== 'object') {
    throw new Error('Personal Branding content.json has an invalid shape.');
  }

  PAVILIONS_DATA = content.pavilions;
  CARNIVAL_METADATA = content.metadata;
}
