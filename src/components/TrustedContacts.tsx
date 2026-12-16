
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  UserRoundPlus,
  Phone,
  Pencil,
  Trash2,
  ShieldCheck,
  X,
  Check,
} from 'lucide-react'

type Contact = {
  id: number
  name: string
  phone: string
  relation: string
}

const initialContacts: Contact[] = []

function TrustedContacts() {
  const [contacts, setContacts] = useState<Contact[]>(() => {
    try {
      const saved = localStorage.getItem('saaya-trusted-contacts')
      return saved ? JSON.parse(saved) as Contact[] : initialContacts
    } catch {
      return initialContacts
    }
  })

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [relation, setRelation] = useState('Family')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem('saaya-trusted-contacts', JSON.stringify(contacts))
  }, [contacts])

  const resetForm = () => {
    setName('')
    setPhone('')
    setRelation('Family')
    setEditingId(null)
    setFormOpen(false)
  }

  const saveContact = () => {
    if (!name.trim() || !phone.trim()) return

    if (editingId !== null) {
      setContacts(previous =>
        previous.map(contact =>
          contact.id === editingId
            ? { ...contact, name: name.trim(), phone: phone.trim(), relation }
            : contact
        )
      )
    } else {
      setContacts(previous => [
        ...previous,
        {
          id: Date.now(),
          name: name.trim(),
          phone: phone.trim(),
          relation,
        },
      ])
    }

    resetForm()
  }

  const editContact = (contact: Contact) => {
    setName(contact.name)
    setPhone(contact.phone)
    setRelation(contact.relation)
    setEditingId(contact.id)
    setFormOpen(true)
  }

  const deleteContact = (id: number) => {
    setContacts(previous => previous.filter(contact => contact.id !== id))
  }

  return (
    <section className="trusted-section" id="contacts">
      <div className="trusted-container">
        <motion.div
          className="trusted-heading"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="section-eyebrow">
            <ShieldCheck size={15} /> YOUR SAFETY NETWORK
          </span>

          <h2>
            Your people.
            <br />
            <span>Your peace of mind.</span>
          </h2>

          <p>
            Keep the people you trust close. Manage your personal safety
            network in one place.
          </p>
        </motion.div>

        <div className="trusted-panel">
          <div className="trusted-panel-header">
            <div>
              <span className="panel-label">PRIVATE NETWORK</span>
              <h3>Trusted contacts</h3>
              <p>{contacts.length} contacts added</p>
            </div>

            <button
              className="add-contact-button"
              onClick={() => {
                resetForm()
                setFormOpen(true)
              }}
            >
              <UserRoundPlus size={17} />
              Add contact
            </button>
          </div>

          <AnimatePresence>
            {formOpen && (
              <motion.div
                className="contact-form"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="form-heading">
                  <h4>{editingId !== null ? 'Edit contact' : 'New contact'}</h4>
                  <button className="close-form" onClick={resetForm} aria-label="Close form">
                    <X size={18} />
                  </button>
                </div>

                <div className="contact-input-grid">
                  <label>
                    Full name
                    <input
                      value={name}
                      onChange={event => setName(event.target.value)}
                      placeholder="Enter full name"
                    />
                  </label>

                  <label>
                    Phone number
                    <input
                      value={phone}
                      onChange={event => setPhone(event.target.value)}
                      placeholder="+91 XXXXX XXXXX"
                      type="tel"
                    />
                  </label>

                  <label>
                    Relationship
                    <select
                      value={relation}
                      onChange={event => setRelation(event.target.value)}
                    >
                      <option>Family</option>
                      <option>Friend</option>
                      <option>Partner</option>
                      <option>Colleague</option>
                      <option>Other</option>
                    </select>
                  </label>
                </div>

                <div className="form-actions">
                  <button className="cancel-button" onClick={resetForm}>
                    Cancel
                  </button>
                  <button
                    className="save-contact-button"
                    onClick={saveContact}
                    disabled={!name.trim() || !phone.trim()}
                  >
                    <Check size={16} />
                    Save contact
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="contact-list">
            {contacts.length === 0 ? (
              <div className="empty-contacts">
                <UserRoundPlus size={30} />
                <p>No trusted contacts yet.</p>
                <span>Add someone you trust to get started.</span>
              </div>
            ) : (
              contacts.map((contact, index) => (
                <motion.div
                  className="contact-card"
                  key={contact.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  layout
                >
                  <div className="contact-avatar">
                    {contact.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="contact-info">
                    <h4>{contact.name}</h4>
                    <span>{contact.relation}</span>
                    <p>
                      <Phone size={13} /> {contact.phone}
                    </p>
                  </div>

                  <div className="contact-actions">
                    <button
                      onClick={() => editContact(contact)}
                      aria-label={`Edit ${contact.name}`}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => deleteContact(contact.id)}
                      aria-label={`Delete ${contact.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          <div className="trusted-note">
            <ShieldCheck size={16} />
            <span>
              Demo only — contacts are stored in this browser on this device.
              They are not transmitted or notified.
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default TrustedContacts
