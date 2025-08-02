import slugify from 'slugify';

export const convertSlug = (str: string) => {
  const slug = slugify(str, {
    lower: true,
    replacement: '-',
    trim: true,
    remove: /[:,]/g,
  });

  return slug;
};
