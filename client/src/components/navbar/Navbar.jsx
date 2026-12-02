import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useMode } from '../../context/ModeContext';
import NotificationDropdown from './NotificationDropdown';
import Button from '../common/Button';
import {
  Heart,
  Compass,
  Search,
  MapPin,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  Home as HomeIcon,
  PawPrint,
  Calendar,
  LayoutDashboard,
  Clock,
  Receipt,
  Sparkles,
  RotateCcw,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { user, isAuthenticated, isAdopter, isShelter, isAdmin, logout } = useAuth();
  const {
    mode,
    resetMode,
    switchToAdopt,
    switchToHavePet,
    switchToShelter,
    isAdopt,
    isHavePet,
    isShelter: isShelterMode
  } = useMode();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHappyTailsActive =
    location.pathname.startsWith('/happy-tails') ||
    location.pathname.startsWith('/community');

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const handleModeChange = (targetMode) => {
    if (targetMode === 'adopt') switchToAdopt();
    else if (targetMode === 'have_pet') switchToHavePet();
    else if (targetMode === 'shelter') switchToShelter();

    if (location.pathname !== '/' || location.search) {
      navigate('/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const isSubPage = location.pathname !== '/';

  const handleResetToGateway = () => {
    resetMode();
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const adoptLinks = [
    { name: 'Browse Pets', path: '/adopt', icon: PawPrint },
    { name: 'AI Match', path: '/ai-match', icon: Compass, badge: 'AI' },
    { name: 'Happy Tails', path: '/happy-tails', icon: Heart, isHeart: true },
    { name: 'Lost & Found', path: '/lost-found', icon: Search }
  ];

  const havePetLinks = [
    { name: 'Boarding', path: '/services/boarding', icon: HomeIcon },
    { name: 'Services', path: '/services', icon: Sparkles },
    { name: 'Nearby Vets', path: '/nearby', icon: MapPin },
    { name: 'Happy Tails', path: '/happy-tails', icon: Heart, isHeart: true }
  ];

  const shelterLinks = [
    { name: 'Shelter Hub', path: isAuthenticated ? '/shelter/dashboard' : '/login', icon: LayoutDashboard },
    { name: 'Applications', path: isAuthenticated ? '/shelter/applications' : '/login', icon: Calendar },
    { name: 'Happy Tails', path: '/happy-tails', icon: Heart, isHeart: true },
    { name: 'Services', path: '/services', icon: HomeIcon }
  ];

  const defaultLinks = [
    { name: 'Browse Pets', path: '/adopt', icon: PawPrint },
    { name: 'Care Services', path: '/services', icon: Sparkles },
    { name: 'Happy Tails', path: '/happy-tails', icon: Heart, isHeart: true },
    { name: 'Nearby Vets', path: '/nearby', icon: MapPin }
  ];

  const activeLinks = isAdopt
    ? adoptLinks
    : isHavePet
    ? havePetLinks
    : isShelterMode
    ? shelterLinks
    : defaultLinks;

  const portalSubtitle = isAdopt
    ? 'Adoption Portal'
    : isHavePet
    ? 'Pet Care Portal'
    : isShelterMode
    ? 'Shelter & Care Hub'
    : 'India Pet Network';

  const renderNavIcon = (link, isActiveRoute) => {
    const Icon = link.icon;
    if (link.isHeart) {
      const filled = isHappyTailsActive || isActiveRoute;
      return (
        <motion.span
          key={filled ? 'heart-filled' : 'heart-outline'}
          initial={false}
          animate={filled ? { scale: [1, 1.25, 1] } : { scale: 1 }}
          transition={{ duration: 0.25 }}
          className="inline-flex items-center justify-center shrink-0"
        >
          <Heart
            className={`w-4 h-4 transition-colors duration-150 ${
              filled ? 'fill-current text-rose-600' : 'text-charcoal-600'
            }`}
          />
        </motion.span>
      );
    }
    return <Icon className="w-4 h-4 shrink-0" />;
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 border-b ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-lg border-cream-300 shadow-sm'
          : 'bg-cream-50/95 backdrop-blur-md border-cream-300/85'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-2.5">
          {/* 1. Left: Optional Sub-Page Back Button + Brand Logo */}
          <div className="flex items-center gap-2 shrink-0">
            {isSubPage && (
              <button
                type="button"
                onClick={handleGoBack}
                aria-label="Go back to previous page"
                title="Go Back"
                className="w-8 h-8 rounded-xl bg-white/90 hover:bg-cream-100 border border-cream-300 text-charcoal-600 hover:text-forest inline-flex items-center justify-center transition-colors duration-150 shadow-2xs cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <Link
              to="/"
              onClick={handleResetToGateway}
              aria-label="PetVerse Home"
              className="flex items-center gap-2.5 shrink-0 group rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-forest via-emerald-800 to-teal-700 flex items-center justify-center text-white shadow-sm ring-1 ring-black/5 group-hover:scale-[1.03] transition-transform duration-150">
                <PawPrint className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-extrabold text-xl tracking-tight text-forest leading-none">
                  Pet<span className="text-amber-600">Verse</span>
                </span>
                <span className="text-[10px] font-semibold text-charcoal-500 tracking-wider uppercase mt-0.5 leading-none">
                  {portalSubtitle}
                </span>
              </div>
            </Link>
          </div>

          {/* 2. Mode Switcher Pill (Single-Row Integrated Control) */}
          <div className="hidden xl:flex items-center gap-1 shrink-0">
            <div
              role="group"
              aria-label="User pathway switcher"
              className="inline-flex items-center p-1 rounded-2xl bg-cream-200/80 border border-cream-300/90 shadow-inner"
            >
              <button
                type="button"
                onClick={() => handleModeChange('adopt')}
                aria-pressed={isAdopt}
                title="I Want to Adopt"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                  isAdopt
                    ? 'bg-amber-400 text-charcoal-950 font-bold shadow-xs'
                    : 'text-charcoal-700 hover:text-charcoal-900 hover:bg-cream-100/80'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    isAdopt ? 'text-charcoal-950 fill-charcoal-950/15' : 'text-rose-500'
                  }`}
                />
                <span>Adopt</span>
              </button>

              <button
                type="button"
                onClick={() => handleModeChange('have_pet')}
                aria-pressed={isHavePet}
                title="I Already Have a Pet"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                  isHavePet
                    ? 'bg-forest text-white font-bold shadow-xs'
                    : 'text-charcoal-700 hover:text-charcoal-900 hover:bg-cream-100/80'
                }`}
              >
                <PawPrint
                  className={`w-3.5 h-3.5 ${isHavePet ? 'text-amber-300' : 'text-teal-700'}`}
                />
                <span>Have Pet</span>
              </button>

              <button
                type="button"
                onClick={() => handleModeChange('shelter')}
                aria-pressed={isShelterMode}
                title="Shelter & Care Provider"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                  isShelterMode
                    ? 'bg-teal-700 text-white font-bold shadow-xs'
                    : 'text-charcoal-700 hover:text-charcoal-900 hover:bg-cream-100/80'
                }`}
              >
                <ShieldCheck
                  className={`w-3.5 h-3.5 ${isShelterMode ? 'text-white' : 'text-forest'}`}
                />
                <span>Shelter</span>
              </button>
            </div>

            {mode && (
              <button
                type="button"
                onClick={handleResetToGateway}
                className="p-2 rounded-xl text-charcoal-600 hover:text-charcoal-900 bg-white border border-cream-300 hover:bg-cream-100 transition-colors duration-150 shadow-2xs cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                title="Switch Option / Opening Screen"
                aria-label="Switch Option"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 3. Contextual Main Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden xl:flex items-center justify-center gap-1"
          >
            {activeLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) => {
                  const active = link.isHeart ? isHappyTailsActive || isActive : isActive;
                  return `inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-[13px] font-semibold transition-all duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                    active
                      ? 'bg-amber-100 text-charcoal-900 ring-1 ring-amber-300/70 shadow-2xs'
                      : 'text-charcoal-700 hover:text-charcoal-900 hover:bg-cream-200/75'
                  }`;
                }}
              >
                {({ isActive }) => (
                  <>
                    {renderNavIcon(link, isActive)}
                    <span>{link.name}</span>
                    {link.badge && (
                      <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider bg-amber-300 text-charcoal-950 rounded-md leading-none">
                        {link.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* 4. Right: Auth / Profile Controls */}
          <div className="hidden xl:flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <NotificationDropdown />

                {isAdopter && (
                  <Link
                    to="/dashboard/my-pets"
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-charcoal-700 hover:text-charcoal-900 px-2.5 py-1.5 rounded-xl hover:bg-cream-200/75 transition-colors duration-150 whitespace-nowrap"
                    title="My Pets & Health Records"
                  >
                    <PawPrint className="w-4 h-4 text-forest" />
                    <span className="hidden 2xl:inline">My Pets</span>
                  </Link>
                )}

                <Link
                  to={
                    isAdmin
                      ? '/admin/dashboard'
                      : isShelter
                      ? '/shelter/dashboard'
                      : '/dashboard'
                  }
                >
                  <Button size="sm" variant="secondary" icon={LayoutDashboard}>
                    Dashboard
                  </Button>
                </Link>

                {/* User Avatar Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Open account menu"
                    aria-expanded={userDropdownOpen}
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center p-0.5 rounded-full hover:ring-2 hover:ring-amber-300 transition-all duration-150 border border-cream-300 bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-forest to-teal-700 text-white font-bold text-xs flex items-center justify-center uppercase">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                  </button>

                  <AnimatePresence>
                    {userDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-cream-300 py-2 z-50"
                      >
                        <div className="px-4 py-2 border-b border-cream-200">
                          <p className="text-sm font-semibold text-charcoal-900 truncate">
                            {user?.name}
                          </p>
                          <p className="text-xs text-charcoal-600 truncate">{user?.email}</p>
                          <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-cream-200 text-charcoal-800">
                            {user?.role}
                          </span>
                        </div>

                        <div className="py-1">
                          <Link
                            to={
                              isAdmin
                                ? '/admin/dashboard'
                                : isShelter
                                ? '/shelter/dashboard'
                                : '/dashboard'
                            }
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-charcoal-800 hover:bg-cream-100 transition-colors duration-150"
                          >
                            <LayoutDashboard className="w-4 h-4 text-charcoal-500" />
                            <span>Dashboard</span>
                          </Link>

                          {isAdopter && (
                            <>
                              <Link
                                to="/dashboard/my-pets"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-charcoal-800 hover:bg-cream-100 transition-colors duration-150"
                              >
                                <PawPrint className="w-4 h-4 text-charcoal-500" />
                                <span>My Pets & Records</span>
                              </Link>
                              <Link
                                to="/dashboard/care"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-charcoal-800 hover:bg-cream-100 transition-colors duration-150"
                              >
                                <Clock className="w-4 h-4 text-charcoal-500" />
                                <span>Care Reminders</span>
                              </Link>
                              <Link
                                to="/dashboard/applications"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-charcoal-800 hover:bg-cream-100 transition-colors duration-150"
                              >
                                <Calendar className="w-4 h-4 text-charcoal-500" />
                                <span>Applications</span>
                              </Link>
                              <Link
                                to="/dashboard/transactions"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-charcoal-800 hover:bg-cream-100 transition-colors duration-150"
                              >
                                <Receipt className="w-4 h-4 text-charcoal-500" />
                                <span>Transactions & Invoices</span>
                              </Link>
                            </>
                          )}
                        </div>

                        <div className="border-t border-cream-200 pt-1">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors duration-150"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Sign out</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Join PetVerse
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile / Tablet Menu Toggle (< xl shows drawer for switcher + nav) */}
          <div className="flex items-center gap-2 xl:hidden">
            {isAuthenticated && <NotificationDropdown />}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-charcoal-800 hover:bg-cream-200 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Drawer (< lg) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.15 }}
            className="xl:hidden border-t border-cream-300 bg-cream-50 px-4 pt-3 pb-6 space-y-4 overflow-hidden"
          >
            {/* Mobile Segmented Control */}
            <div className="p-1 rounded-xl bg-cream-200 border border-cream-300 grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => {
                  handleModeChange('adopt');
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-1 text-[11px] font-semibold rounded-lg flex flex-col items-center justify-center gap-1 transition-all duration-150 ${
                  isAdopt
                    ? 'bg-amber-400 text-charcoal-950 shadow-2xs'
                    : 'text-charcoal-700 hover:text-charcoal-900'
                }`}
              >
                <PawPrint className="w-4 h-4" />
                <span>Want Adopt</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleModeChange('have_pet');
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-1 text-[11px] font-semibold rounded-lg flex flex-col items-center justify-center gap-1 transition-all duration-150 ${
                  isHavePet
                    ? 'bg-forest text-white shadow-2xs'
                    : 'text-charcoal-700 hover:text-charcoal-900'
                }`}
              >
                <HomeIcon className="w-4 h-4" />
                <span>Have Pet</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleModeChange('shelter');
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-1 text-[11px] font-semibold rounded-lg flex flex-col items-center justify-center gap-1 transition-all duration-150 ${
                  isShelterMode
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'text-charcoal-700 hover:text-charcoal-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Shelter/Host</span>
              </button>
            </div>

            {mode && (
              <button
                type="button"
                onClick={() => {
                  handleResetToGateway();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-1.5 text-xs font-medium text-charcoal-600 hover:text-charcoal-900 hover:bg-cream-200/70 rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Switch Option</span>
              </button>
            )}

            <nav aria-label="Mobile navigation" className="space-y-1">
              {activeLinks.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => {
                    const active = link.isHeart ? isHappyTailsActive || isActive : isActive;
                    return `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-amber-100 text-charcoal-900 font-semibold'
                        : 'text-charcoal-700 hover:bg-cream-200/70 hover:text-charcoal-900'
                    }`;
                  }}
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-2.5">
                        {renderNavIcon(link, isActive)}
                        <span>{link.name}</span>
                      </div>
                      {link.badge && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-300 text-charcoal-950 rounded-md">
                          {link.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="pt-3 border-t border-cream-300 space-y-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to={
                      isAdmin
                        ? '/admin/dashboard'
                        : isShelter
                        ? '/shelter/dashboard'
                        : '/dashboard'
                    }
                    onClick={() => setMobileMenuOpen(false)}
                    className="block"
                  >
                    <Button variant="primary" size="md" className="w-full">
                      Go to Dashboard
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="md"
                    className="w-full text-rose-700 border-rose-200 hover:bg-rose-50"
                    onClick={handleLogout}
                  >
                    Sign Out ({user?.name})
                  </Button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="ghost" size="md" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="primary" size="md" className="w-full">
                      Join PetVerse
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
