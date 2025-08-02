export const getYoutubeThumbnail = (
  url: string,
  quality: string = 'maxresdefault',
) => {
  const regex = /(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? `https://img.youtube.com/vi/${match[1]}/${quality}.jpg` : null;
};
