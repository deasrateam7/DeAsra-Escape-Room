export let WALLS_DATA = [];
export let REWARDS_CATALOG = {};

export async function loadWallData() {
  const response = await fetch(new URL('../../content.json', import.meta.url));
  if (!response.ok) {
    throw new Error(`Unable to load Discipline to Execute content: HTTP ${response.status}`);
  }

  const content = await response.json();
  const videoIds = ['wall1', 'video92', 'video93', 'video94', 'video95', 'video96', 'video97'];
  if (!Array.isArray(content.walls) || !content.rewards || typeof content.rewards !== 'object' ||
      !content.videos || videoIds.some(id => typeof content.videos[id] !== 'string')) {
    throw new Error('Discipline to Execute content.json has an invalid shape.');
  }

  WALLS_DATA = content.walls;
  REWARDS_CATALOG = content.rewards;
  Object.assign(DISCIPLINE_VIDEOS, content.videos);
}

export const DISCIPLINE_VIDEOS = {
  wall1: '',
  video92: '',
  video93: '',
  video94: '',
  video95: '',
  video96: '',
  video97: ''
};
