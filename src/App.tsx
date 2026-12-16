
import { motion } from 'motion/react'
import { Mail, Shield } from 'lucide-react'

import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Features from './components/Features'
import SafetyDashboard from './components/SafetyDashboard'
import SafetyMap from './components/SafetyMap'
import SafeJourney from './components/SafeJourney'
import TrustedContacts from './components/TrustedContacts'

import './styles/global.css'

function App() {
  return (
    <motion.main
      id="top"
      className="saaya-app"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <div className="ambient-glow glow-one" />
      <div className="ambient-glow glow-two" />

      <Navbar />

      <Hero />

      <Features />

      <SafetyDashboard />

      <SafeJourney />

      <SafetyMap />

      <TrustedContacts />

      <footer className="saaya-footer" id="mission">
        <div className="saaya-footer-brand">
          <Shield size={25} />
          <span>SAAYA.</span>
        </div>

        <p className="saaya-footer-tagline">
          Move freely. Feel safer.
        </p>

        <div className="saaya-footer-owner">
          <span>Created & owned by</span>
          <strong>Ishika Rastogi</strong>
        </div>

        <a
          className="saaya-footer-email"
          href="mailto:ishxfo@gmail.com"
        >
          <Mail size={16} />
          ishxfo@gmail.com
        </a>

        <div className="saaya-footer-bottom">
          <small>© 2026 SAAYA. All rights reserved.</small>

          <a href="#top" aria-label="Back to top">
            Back to top ↑
          </a>
        </div>
      </footer>
    </motion.main>
  )
}

export default App
