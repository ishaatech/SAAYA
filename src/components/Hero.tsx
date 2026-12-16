
import { ArrowRight, Play } from 'lucide-react'
import { motion } from 'motion/react'
import ThreeScene from './ThreeScene'
import ParticleField from './ParticleField'

export default function Hero() {
  return (
    <section className="hero" id="platform">
      <ParticleField />

      <motion.div
        className="hero-content"
        initial={{ opacity: 0, x: -35 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 0.2 }}
      >
        <div className="hero-eyebrow">
          <span className="status-dot" />
          A NEW ERA OF PERSONAL SAFETY
        </div>

        <h1 className="hero-title">
          Move freely.
          <span>Feel safer.</span>
        </h1>

        <p className="hero-description">
          Your safety deserves more than an emergency button.
          SAAYA brings thoughtful safety tools, trusted connections
          and greater confidence into every journey.
        </p>

        <div className="hero-actions">
          <a href="#how-it-works" className="primary-button">
            Discover SAAYA <ArrowRight size={17} />
          </a>

          <a href="#mission" className="secondary-button">
            <Play size={15} /> Our mission
          </a>
        </div>
      </motion.div>

      <motion.div
        className="hero-visual"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, delay: 0.3 }}
      >
        <ThreeScene />

        <div className="visual-caption">
          YOUR SAFETY. YOUR SPACE.
        </div>
      </motion.div>
    </section>
  )
}
