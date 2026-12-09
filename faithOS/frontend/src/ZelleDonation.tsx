import { useState } from 'react'
import { CheckCircle2, Copy, Send, X } from 'lucide-react'
import { api, type ZelleConfiguration } from './api'
import { formatMoney } from './money'

export function ZelleDonation({ config }: { config: ZelleConfiguration }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const value = Number(amount)
  const valid = Number.isFinite(value) && value >= 1
  async function copy() {
    await navigator.clipboard.writeText(config.contact)
    setMessage('Zelle contact copied.')
  }
  async function record() {
    if (!valid) return
    setSaving(true)
    setMessage('')
    try {
      await api.recordZelleDonation(value, notes)
      setMessage('Thank you! Your Zelle donation was recorded.')
      setAmount('')
      setNotes('')
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Unable to record your donation.')
    } finally {
      setSaving(false)
    }
  }
  return <>
    <section className="card pix-banner zelle-banner">
      <div className="pix-heart"><Send /></div>
      <div>
        <span className="eyebrow">Generosity</span>
        <h2>Give with Zelle</h2>
        <p>Send your gift from your bank's app with Zelle, then record it here.</p>
      </div>
      <button className="primary" onClick={() => setOpen(true)}>Donate with Zelle</button>
    </section>
    {open && <div className="modal-backdrop" onMouseDown={() => setOpen(false)}>
      <section className="person-modal pix-modal" role="dialog" aria-modal="true" aria-labelledby="zelle-title" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-heading">
          <div><span className="eyebrow">Zelle donation</span><h2 id="zelle-title">Support your church</h2></div>
          <button onClick={() => setOpen(false)} aria-label="Close"><X /></button>
        </div>
        <label className="pix-amount">Donation amount (USD)<input type="number" min="1" step="0.01" inputMode="decimal" placeholder="50.00" value={amount} onChange={e => { setAmount(e.target.value); setMessage('') }} /></label>
        <div className="pix-code zelle-details">
          <small>Send to</small>
          <b>{config.contact}</b>
          <small>Recipient: {config.recipient}</small>
          {valid && <strong>{formatMoney(value, 'USD')}</strong>}
          <button className="secondary" onClick={copy}><Copy size={16} />Copy Zelle contact</button>
        </div>
        <ol className="zelle-steps">
          <li>Open your bank's app and choose Zelle.</li>
          <li>Send the amount to the email or phone number above.</li>
          <li>Check that the recipient name matches before you confirm.</li>
        </ol>
        <label className="pix-notes">Optional note<textarea rows={2} maxLength={500} value={notes} onChange={e => setNotes(e.target.value)} /></label>
        <p className="pix-warning">Complete the payment in your bank before recording it here. FaithOS does not move money or verify Zelle payments.</p>
        {message && <div className={message.startsWith('Thank') || message.endsWith('copied.') ? 'form-success' : 'form-error'}>{message}</div>}
        <div className="modal-actions">
          <button className="secondary" onClick={() => setOpen(false)}>Close</button>
          <button className="primary" disabled={!valid || saving} onClick={record}><CheckCircle2 size={16} />{saving ? 'Recording…' : 'I completed the Zelle payment'}</button>
        </div>
      </section>
    </div>}
  </>
}
