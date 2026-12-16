
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Shield,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '#top' },
  { label: 'Features', href: '#features' },
  { label: 'Dashboard', href: '#dashboard' },
  { label: 'Safe Journey', href: '#journey' },
  { label: 'Safety Map', href: '#safety-map' },
  { label: 'Trusted Contacts', href: '#contacts' },
  { label: 'Our Mission', href: '#mission' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <motion.header
      className="saaya-navbar"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      <nav className="navbar-inner">
        <a href="#top" className="navbar-brand" aria-label="SAAYA home">
          <div className="brand-icon">
            <Shield size={21} strokeWidth={1.7} />
          </div>

          <span>SAAYA<span className="brand-dot">.</span></span>
        </a>

        <div className="navbar-links">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </div>

        <a href="#contacts" className="navbar-cta">
          <span>Build your network</span>
          <ArrowUpRight size={16} />
        </a>

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            {navLinks.map((link, index) => (
              <motion.a
                key={link.href}
                href={link.href}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
                <ArrowUpRight size={15} />
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

export default Navbar
