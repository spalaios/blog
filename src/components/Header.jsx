import React from 'react';
import { Link, NavLink } from 'react-router-dom';

const Header = () => (
  <header className="container">
    <nav className="nav">
      <Link to="/" className="logo-link" aria-label="Suraj Palai, home page">Suraj Palai</Link>
      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/blog">Blog</NavLink>
      </div>
    </nav>
  </header>
);

export default Header;
