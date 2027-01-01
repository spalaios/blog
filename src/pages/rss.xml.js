import rss from '@astrojs/rss';
import { getPosts } from '../posts.js';

export async function GET(context) {
  return rss({
    title: 'Suraj Palai',
    description: 'A collection of my learnings',
    site: context.site,
    trailingSlash: false,
    items: (await getPosts()).map((post) => ({
      title: post.data.title,
      description: post.data.excerpt,
      pubDate: post.data.date,
      link: `/blog/${post.id}`,
    })),
  });
}
