import {getCollection} from 'astro:content';
export const posts = (await getCollection('blog', ({data}) => !data.draft && data.date.getTime() <= Date.now())).sort(
  (a, b) => +b.data.date - +a.data.date,
);
