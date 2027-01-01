import React from 'react';
import { Link } from 'react-router-dom';
import { blogPosts } from './BlogPost';

const Blog = () => {
  return (
    <>
      <h1 className="mono-title">Blog</h1>
      <p className="mono-description">A collection of my learnings</p>

      <div className="post-list">
        {blogPosts.map(post => (
          <Link key={post.id} to={`/blog/${post.id}`} className="post-row">
            <span className="post-date">{post.date}</span>
            <h2 className="post-title">{post.title}</h2>
            <p className="post-excerpt">{post.excerpt}</p>
          </Link>
        ))}
      </div>
    </>
  );
};

export default Blog;
