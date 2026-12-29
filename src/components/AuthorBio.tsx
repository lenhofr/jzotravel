import { AUTHOR } from '../data/author'

/** The author's name and bio, at the end of each post. About.tsx lays out its own. */
export default function AuthorBio() {
  return (
    <section id="author" className="scroll-mt-24 border-l-2 border-jzo-gold pl-5">
      <p className="text-jzo-gold text-xs font-medium tracking-[0.3em] uppercase mb-2">Written by</p>
      <p className="font-serif text-xl text-slate-900">{AUTHOR.name}</p>
      <p className="text-slate-500 text-sm mb-3">{AUTHOR.role}</p>
      <p className="text-slate-600 leading-relaxed">{AUTHOR.bio}</p>
    </section>
  )
}
