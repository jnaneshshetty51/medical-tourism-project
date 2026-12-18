import Link from 'next/link';
import { specialityBlocks } from '@/components/treatments/catalog';
import { prisma } from '@medical-tourism-project/shared-utilities';

export const metadata = { title: 'Treatment directory' };
export default async function TreatmentsPage({ searchParams }: {searchParams: Promise<{ q?: string }>}) {
    const { q = '' } = await searchParams;
    const query = typeof q === 'string' ? q.trim() : '';
    const records = await prisma.treatment.findMany({ where: { NOT: {slug: {startsWith: 'sample-'}} }, select: {name: true, slug: true, procedures: true} });
    const entries = specialityBlocks.map(block => ({name: block.title, slug: block.slug, procedures: block.procedures.map(p => p.name).join(' · ')}));
    entries.push({name: 'Neurology', slug: 'neurology', procedures: 'Brain and spine care'});
    for (const record of records) if (!entries.some(entry => entry.slug === record.slug)) entries.push({...record, procedures: record.procedures ?? ''});
    const matches = entries.filter(entry => (entry.name + ' ' + entry.procedures).toLowerCase().includes(query.toLowerCase()));
    return <section className="container mx-auto max-w-5xl px-5 py-12">
        <h1 className="text-4xl font-semibold">Treatment directory</h1>
        <p className="my-4">Find a specialty by name or procedure.</p>
        <form action="/treatments" role="search" className="flex flex-wrap items-center gap-3">
            <input key={query} aria-label="Specialty or procedure" name="q" defaultValue={query} type="search" placeholder="Search specialties or procedures" className="min-w-0 flex-1 rounded-lg border p-3"/>
            <button className="btn btn-primary">Search</button>{query && <Link href="/treatments" className="underline">Clear search</Link>}
        </form>
        <p role="status" className="my-5">{matches.length} {matches.length === 1 ? 'specialty' : 'specialties'}</p>
        <ul className="grid gap-4 md:grid-cols-2">{matches.map(entry => <li key={entry.slug} className="rounded-xl border p-5">
            <h2 className="text-xl font-semibold"><Link className="underline" href={`/treatments/${entry.slug}`}>{entry.name}</Link></h2>
            <p className="mt-3">{entry.procedures}</p>
        </li>)}</ul>
        {!matches.length && <p>Try a broader term or <Link className="underline" href="/contact">contact the coordination team</Link>.</p>}
    </section>;
}
