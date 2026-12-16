
import { motion } from 'motion/react'
import {
  ShieldCheck,
  Users,
  MapPin,
  ArrowUpRight,
} from 'lucide-react'

const features = [
  {
    number: '01',
    icon: ShieldCheck,
    title: 'Your safety, one tap away.',
    description:
      'A thoughtfully designed safety interface that helps you access important tools when you need them.',
    tag: 'PERSONAL PROTECTION',
  },
  {
    number: '02',
    icon: Users,
    title: 'Never feel alone.',
    description:
      'Build your trusted circle and keep the people who matter connected to your journey.',
    tag: 'TRUSTED CONNECTIONS',
  },
  {
    number: '03',
    icon: MapPin,
    title: 'Every journey matters.',
    description:
      'Explore journey check-ins and location-sharing concepts designed to give you more peace of mind.',
    tag: 'SMART JOURNEYS',
  },
]

export default function Features() {
  return (
    <section className="features-section" id="how-it-works">
      <motion.div
        className="section-heading"
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7 }}
      >
        <span className="section-eyebrow">DESIGNED AROUND YOU</span>

        <h2>
          Safety should feel
          <span> effortless.</span>
        </h2>

        <p>
          Thoughtful technology. Meaningful connections.
          A little more confidence in every step.
        </p>
      </motion.div>

      <div className="features-grid">
        {features.map((feature, index) => {
          const Icon = feature.icon

          return (
            <motion.article
              key={feature.number}
              className="feature-card"
              initial={{ opacity: 0, y: 45 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: index * 0.15,
              }}
              whileHover={{ y: -9 }}
            >
              <div className="feature-card-top">
                <span className="feature-number">
                  / {feature.number}
                </span>
                <ArrowUpRight size={19} />
              </div>

              <div className="feature-icon">
                <Icon size={27} strokeWidth={1.5} />
              </div>

              <span className="feature-tag">{feature.tag}</span>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

              <div className="feature-line" />
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
