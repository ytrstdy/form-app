export interface SocialPreset {
  id: string;
  platform: string;
  label: string;
  width: number;
  height: number;
  safeMargin: number;
  note?: string;
}

export const SOCIAL_PRESETS: SocialPreset[] = [
  { id: 'ig-post', platform: 'Instagram', label: 'Post quadrado', width: 1080, height: 1080, safeMargin: 80 },
  { id: 'ig-portrait', platform: 'Instagram', label: 'Post retrato 4:5', width: 1080, height: 1350, safeMargin: 80, note: 'Formato com maior alcance no feed.' },
  { id: 'ig-story', platform: 'Instagram', label: 'Story', width: 1080, height: 1920, safeMargin: 140, note: 'Evite a área de 250px no topo e embaixo.' },
  { id: 'ig-reel', platform: 'Instagram', label: 'Capa de Reels', width: 1080, height: 1920, safeMargin: 140 },
  { id: 'fb-post', platform: 'Facebook', label: 'Post', width: 1200, height: 630, safeMargin: 60 },
  { id: 'x-post', platform: 'X / Twitter', label: 'Post', width: 1200, height: 675, safeMargin: 60 },
  { id: 'yt-thumb', platform: 'YouTube', label: 'Thumbnail', width: 1280, height: 720, safeMargin: 60, note: 'Títulos grandes funcionam melhor em mobile.' },
  { id: 'yt-banner', platform: 'YouTube', label: 'Banner do canal', width: 2560, height: 1440, safeMargin: 160 },
  { id: 'li-post', platform: 'LinkedIn', label: 'Post', width: 1200, height: 627, safeMargin: 60 },
  { id: 'pin-pin', platform: 'Pinterest', label: 'Pin', width: 1000, height: 1500, safeMargin: 60 },
  { id: 'tiktok-video', platform: 'TikTok', label: 'Vídeo', width: 1080, height: 1920, safeMargin: 140 },
  { id: 'linkedin-banner', platform: 'LinkedIn', label: 'Banner', width: 1584, height: 396, safeMargin: 60 },
];

export const PLATFORMS = Array.from(new Set(SOCIAL_PRESETS.map((preset) => preset.platform)));
