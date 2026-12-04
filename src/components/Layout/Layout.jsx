// src/components/Layout/Layout.jsx
// Every normal page = Navbar on top + the page + Footer at the bottom.
// <Outlet /> is the spot where React Router puts the current page.
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';

const Layout = () => {
  const { pathname } = useLocation();

  // Jump to the top whenever the page changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default Layout;
