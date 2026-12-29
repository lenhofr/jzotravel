import { AUTHOR } from '../data/author'

/** The author's name and bio, at the end of each post and in About. */
export default function AuthorBio({ id, label }: { id: string; label: string }) {
  return (
    <section id={id} className="scroll-mt-24 border-l-2 border-jzo-gold pl-5">
      <p className="text-jzo-gold text-xs font-medium tracking-[0.3em] uppercase mb-2">{label}</p>
      <p className="font-serif text-xl text-slate-900">{AUTHOR.name}</p>
      <p className="text-slate-500 text-sm mb-3">{AUTHOR.role}</p>
      <p className="text-slate-600 leading-relaxed">{AUTHOR.bio}</p>
    </section>
  )
}
