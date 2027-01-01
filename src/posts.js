import { getCollection } from 'astro:content';

export const getPosts = async () =>
  (await getCollection('blog')).sort((a, b) => b.data.date - a.data.date);

export const formatDate = (date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export const readingTime = (post) => `${Math.ceil(post.body.split(/\s+/).length / 220)} min read`;
