import { AUTHOR } from '../data/author'
import AuthorBio from './AuthorBio'

export default function About() {
  return (
    <section id="about" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
        <div>
          <p className="text-jzo-gold text-xs font-medium tracking-[0.3em] uppercase mb-4">Our Story</p>
          <h2 className="font-serif text-4xl md:text-5xl text-slate-900 leading-tight mb-6">
            Travel Is Personal.<br />We Treat It That Way.
          </h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-5">
            JZO Travel was built by two people who've spent years exploring the world together
            and fell in love with helping others do the same. After filling journals with hidden gems,
            favorite tables, and roads less traveled, we decided to share that passion with people who
            deserve more than a cookie-cutter itinerary.
          </p>
          <p className="text-slate-600 leading-relaxed mb-5">
            We keep JZO small on purpose, so you'll work directly with us and never a call center. We take the time to understand what you love, what you need,
            and what you've always dreamed of, and then we make it real.
          </p>
          <p className="text-slate-400 text-sm leading-relaxed italic">
            When we're not planning your next adventure, you'll find us somewhere in the world with
            a notebook in hand and a pug in tow, scouting the next perfect spot.
          </p>
          <div className="mt-10">
            <AuthorBio id={AUTHOR.anchor} label="Meet Matt" />
          </div>
        </div>

        <div className="relative">
          <img
            src="/images/andes-llama.webp"
            alt="A llama in sunglasses beside a guide in a traditional poncho in the Andes"
            className="w-full h-[480px] object-cover shadow-xl"
          />
          <div className="absolute -bottom-5 -left-5 w-48 h-32 bg-jzo-gold -z-10" />
        </div>
      </div>
    </section>
  )
}
