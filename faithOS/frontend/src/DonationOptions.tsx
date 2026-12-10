import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import { api, type PixConfiguration, type ZelleConfiguration } from './api'
import { PixDonation } from './PixDonation'
import { ZelleDonation } from './ZelleDonation'

export function DonationOptions() {
  const [pix, setPix] = useState<PixConfiguration | null>(null)
  const [zelle, setZelle] = useState<ZelleConfiguration | null>(null)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    Promise.allSettled([api.pixConfiguration(), api.zelleConfiguration()]).then(([pixResult, zelleResult]) => {
      setPix(pixResult.status === 'fulfilled' ? pixResult.value : null)
      setZelle(zelleResult.status === 'fulfilled' ? zelleResult.value : null)
      setLoaded(true)
    })
  }, [])
  if (!loaded) return null
  if (!pix && !zelle) return <section className="card pix-banner">
    <div className="pix-heart"><Heart /></div>
    <div>
      <span className="eyebrow">Generosity</span>
      <h2>Online giving</h2>
      <p>Your church administrator has not set up online giving yet.</p>
    </div>
  </section>
  return <>
    {zelle && <ZelleDonation config={zelle} />}
    {pix && <PixDonation config={pix} />}
  </>
}
