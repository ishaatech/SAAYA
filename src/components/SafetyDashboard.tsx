
import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ShieldCheck,
  MapPin,
  Users,
  Navigation,
  Radio,
  Clock3,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'

export default function SafetyDashboard() {
  const [checkedIn, setCheckedIn] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [demoAlert, setDemoAlert] = useState(false)

  return (
    <section className="dashboard-section" id="dashboard">
      <div className="dashboard-heading">
        <span className="section-eyebrow">THE SAAYA EXPERIENCE</span>
        <h2>
          Your world.
          <span> A little safer.</span>
        </h2>
        <p>
          A preview of the tools designed to help you feel more
          confident wherever life takes you.
        </p>
      </div>

      <motion.div
        className="dashboard-window"
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="dashboard-topbar">
          <div className="dashboard-brand">
            <ShieldCheck size={19} />
            <span>SAAYA <b>CONTROL</b></span>
          </div>
          <span className="demo-indicator">
            <span /> INTERACTIVE DEMO
          </span>
        </div>

        <div className="dashboard-content">
          <div className="dashboard-welcome">
            <div>
              <span className="dashboard-overline">YOUR PERSONAL SPACE</span>
              <h3>Welcome back.</h3>
              <p>Your safety journey starts here.</p>
            </div>
            <div className="dashboard-date">
              <Clock3 size={14} />
              Personal safety preview
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-main-card">
              <div className="card-label">
                <span className="live-dot" />
                EMERGENCY ACCESS
              </div>

              <div className="sos-visual">
                <div className="sos-ring sos-ring-one" />
                <div className="sos-ring sos-ring-two" />
                <button
                  className="sos-button"
                  onClick={() => setDemoAlert(!demoAlert)}
                  aria-pressed={demoAlert}
                >
                  <ShieldCheck size={31} />
                  <strong>{demoAlert ? 'CANCEL' : 'SOS'}</strong>
                  <small>{demoAlert ? 'DEMO ACTIVE' : 'DEMO ONLY'}</small>
                </button>
              </div>

              <div className="sos-caption">
                {demoAlert ? (
                  <>
                    <AlertTriangle size={16} />
                    Demo alert activated. No message was sent.
                  </>
                ) : (
                  'Explore the emergency interface'
                )}
              </div>

              <p className="demo-disclaimer">
                This is a visual demonstration. It does not contact
                emergency services or notify anyone.
              </p>
            </div>

            <div className="dashboard-side">
              <div className="mini-card">
                <div className="mini-card-heading">
                  <span className="mini-icon"><Users size={19} /></span>
                  <span>TRUSTED CIRCLE</span>
                  <ArrowUpRight size={15} />
                </div>
                <h4>Your people, closer.</h4>
                <p>Trusted contacts can be configured in a future version.</p>
                <div className="contact-placeholder">
                  <span>+</span>
                  Add a trusted contact
                </div>
              </div>

              <div className="mini-card">
                <div className="mini-card-heading">
                  <span className="mini-icon"><MapPin size={19} /></span>
                  <span>LOCATION SHARING</span>
                </div>
                <h4>{sharing ? 'Sharing preview on' : 'Your location, your choice.'}</h4>
                <p>
                  {sharing
                    ? 'Demo mode enabled. No location is being transmitted.'
                    : 'Choose when a location-sharing feature should be active.'}
                </p>
                <button
                  className={`toggle-button ${sharing ? 'toggle-active' : ''}`}
                  onClick={() => setSharing(!sharing)}
                  aria-pressed={sharing}
                >
                  {sharing ? 'Disable demo' : 'Enable demo'}
                  <Radio size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="dashboard-bottom">
            <div className="journey-card">
              <div className="journey-icon">
                <Navigation size={20} />
              </div>
              <div className="journey-copy">
                <strong>Journey check-in</strong>
                <span>
                  {checkedIn
                    ? 'Demo check-in completed.'
                    : 'A small reminder to check in with yourself.'}
                </span>
              </div>
              <button
                className="checkin-button"
                onClick={() => setCheckedIn(!checkedIn)}
              >
                {checkedIn ? (
                  <><CheckCircle2 size={15} /> Checked in</>
                ) : (
                  <>Check in <ArrowUpRight size={15} /></>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
