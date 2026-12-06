import { Link, NavLink, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import HomeworkOnePage from './pages/HomeworkOnePage.jsx';
import HomeworkTwoPage from './pages/HomeworkTwoPage.jsx';
import FairPlayAppealPortal from './components/FairPlayAppealPortal.jsx';
import PhotoGalleryLayout from './pages/PhotoGalleryLayout.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const navItems = [
  { to: '/', label: 'Tổng quan', end: true },
  { to: '/homework-1', label: 'Homework 1' },
  { to: '/homework-2', label: 'Homework 2' },
  { to: '/gallery', label: 'Homework 3' },
];

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Lab 04, về trang tổng quan">
          <span className="brand-mark">L4</span>
          <span>LAB 04 <span className="brand-muted">/ MULTI-ROUTE SPA</span></span>
        </Link>
        <nav aria-label="Điều hướng chính">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/homework-1" element={<HomeworkOnePage />} />
          <Route path="/homework-2" element={<HomeworkTwoPage />} />
          <Route path="/gallery" element={<PhotoGalleryLayout />} />
          <Route path="/dossier/himass" element={<FairPlayAppealPortal playerID="himass" />} />
          <Route path="/dossier/tanvuu" element={<FairPlayAppealPortal playerID="tanvuu" />} />
          <Route path="/dossier/:playerID" element={<FairPlayAppealPortal />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="site-footer">Bài tập Full-Stack · React · Express · MongoDB</footer>
    </div>
  );
}
