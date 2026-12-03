import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Search, Bookmark, PlusCircle, Menu, X } from 'lucide-react';
import { storageService } from '../services/storage';

export default function Navbar() {
  const [watchlistCount, setWatchlistCount] = useState(() => storageService.getWatchlist().length);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const refreshWatchlistCount = () => {
    const list = storageService.getWatchlist();
    setWatchlistCount(list.length);
  };

  useEffect(() => {
    refreshWatchlistCount();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleStorageUpdate = () => refreshWatchlistCount();
    window.addEventListener('storage', handleStorageUpdate);
    window.addEventListener('watchlistUpdated', handleStorageUpdate);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', handleStorageUpdate);
      window.removeEventListener('watchlistUpdated', handleStorageUpdate);
    };
  }, []);

  const navLinkClass = ({ isActive }) =>
    `text-xs sm:text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
      isActive ? 'text-white font-bold' : 'text-[#B89DA8] hover:text-white'
    }`;

  return (
    <header
      className={`absolute top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-black/55 backdrop-blur-xl border-b border-white/10 py-2 shadow-2xl'
          : 'bg-gradient-to-b from-black/65 via-black/25 to-transparent py-3'
      }`}
    >
      <div className="relative max-w-[1400px] mx-auto px-4 sm:px-8 flex items-center justify-between gap-6">
        {/* Gauche : Logo */}
        <Link to="/" className="flex items-center shrink-0 group focus:outline-none">
          <img
            src="/logo.png"
            alt="Logo Sinema"
            width={420}
            height={257}
            decoding="async"
            className="h-14 sm:h-16 md:h-20 w-auto object-contain transition-transform duration-300 group-hover:scale-105 filter drop-shadow-[0_2px_14px_rgba(212,11,1,0.55)]"
          />
        </Link>

        {/* Centre : Liens de navigation centrés */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7 md:absolute md:left-1/2 md:-translate-x-1/2">
          <NavLink to="/" className={navLinkClass}>
            Accueil
          </NavLink>
          <NavLink to="/recherche" className={navLinkClass}>
            Populaires
          </NavLink>
          <NavLink to="/ajouter" className={navLinkClass}>
            Ajouter
          </NavLink>
          <NavLink to="/watchlist" className={navLinkClass}>
            Ma Liste
          </NavLink>
        </nav>

        {/* Droite : Icônes rapides Recherche, Ma Liste, Profil */}
        <div className="flex items-center gap-4">
          <Link
            to="/recherche"
            aria-label="Rechercher un film"
            title="Rechercher"
            className="p-1.5 text-white/85 hover:text-[#FBD58A] transition-colors"
          >
            <Search className="w-5 h-5" />
          </Link>

          <Link
            to="/ajouter"
            aria-label="Ajouter un film"
            title="Ajouter un film"
            className="hidden sm:inline-flex p-1.5 text-white/85 hover:text-[#FBD58A] transition-colors"
          >
            <PlusCircle className="w-5 h-5" />
          </Link>

          <Link
            to="/watchlist"
            aria-label="Ma Liste"
            title="Ma Liste de favoris"
            className="relative p-1.5 text-white/85 hover:text-[#FBD58A] transition-colors"
          >
            <Bookmark className="w-5 h-5" />
            {watchlistCount > 0 && (
              <span className="absolute -top-1 -right-1.5 min-w-[17px] h-[17px] px-1 flex items-center justify-center text-[10px] font-bold rounded-full bg-[#D40B01] text-white">
                {watchlistCount}
              </span>
            )}
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-white hover:bg-white/10"
            aria-label="Ouvrir le menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Tiroir Mobile */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#2A1018]/85 border-b border-[#AA514A]/25 px-4 pt-3 pb-6 space-y-2 backdrop-blur-xl animate-fadeIn">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-[#D40B01]/20"
          >
            Accueil
          </Link>
          <Link
            to="/recherche"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-[#D40B01]/20"
          >
            Rechercher
          </Link>
          <Link
            to="/ajouter"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-[#D40B01]/20"
          >
            Ajouter un film
          </Link>
          <Link
            to="/watchlist"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-[#D40B01]/20"
          >
            <span>Ma Liste</span>
            {watchlistCount > 0 && (
              <span className="px-2 py-0.5 text-xs rounded-full bg-[#D40B01] text-white font-bold">
                {watchlistCount}
              </span>
            )}
          </Link>
        </div>
      )}
    </header>
  );
}
