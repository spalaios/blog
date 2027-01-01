import React from 'react';
import { Link } from 'react-router-dom';
import { blogPosts } from './BlogPost';

const Home = () => {
  return (
    <>
      <h1 className="mono-title">Hi, I'm Suraj.</h1>
      <p className="mono-description">
        Programmer, gamer, wanderer, reader. I've spent 8 years building backend applications, but I'm equally passionate about getting lost in a great book or exploring a new city. Currently working through my PS5 backlog while planning my next trip.
      </p>

      <section className="post-list">
        <h2 className="mono-section-title">Recent posts</h2>
        {blogPosts.map(post => (
          <Link key={post.id} to={`/blog/${post.id}`} className="post-row">
            <span className="post-date">{post.date}</span>
            <h3 className="post-title">{post.title}</h3>
          </Link>
        ))}
        <Link to="/blog" className="text-link">View all posts →</Link>
      </section>

      <footer className="home-footer">
        <h2 className="mono-section-title">Let's connect</h2>
        <div className="home-footer-links">
          <a href="mailto:palaisuraj@gmail.com">palaisuraj@gmail.com</a>
          <a href="https://www.linkedin.com/in/surajpalai" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </footer>
    </>
  );
};

export default Home;
