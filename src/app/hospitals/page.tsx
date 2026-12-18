import Link from 'next/link';
import { prisma } from '@medical-tourism-project/shared-utilities';

export const metadata = { title: 'Hospital directory' };

export default async function Directory({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const params = await searchParams;
    const query = typeof params.q === 'string' ? params.q.trim() : '';
    const city = typeof params.city === 'string' ? params.city.trim() : '';
    const treatment = typeof params.treatment === 'string' ? params.treatment : '';
    const records = await prisma.hospital.findMany({
        where: { verifiedAt: { not: null }, name: { contains: query }, ...(city && { city }), ...(treatment && { treatments: { some: { slug: treatment } } }), },
        select: { id: true, name: true, slug: true, city: true, },
        orderBy: { name: 'asc' },
    });
    return <section className="container mx-auto max-w-5xl px-5 py-12">
        <h1 className="text-4xl font-semibold">Hospital directory</h1>
        <form role="search" action="/hospitals" className="my-6 flex flex-wrap items-end gap-3">
            <label>Search by name<input key={query} name="q" type="search" defaultValue={query} className="block rounded-lg border p-3" /></label>
            <label>City<input name="city" key={city} defaultValue={city} className="block rounded-lg border p-3" /></label>
            {treatment && <input type="hidden" name="treatment" value={treatment} />}
            <button className="btn btn-primary">Search</button>
            <Link href="/hospitals" className="underline">Clear filters</Link>
        </form>
        <p role="status">{records.length} {records.length === 1 ? 'hospital' : 'hospitals'}</p>
        {records.length ? <ul className="my-5 grid gap-4 md:grid-cols-2">{records.map(record =>
            <li key={record.id} className="rounded-xl border p-5"><Link className="text-xl underline" href={`/hospitals/${record.slug}`}>{record.name}</Link><p>{record.city}</p></li>
        )}</ul> : <p className="my-5">No reviewed profiles available for this selection. <Link href="/contact" className="underline">Ask the coordination team</Link>.</p>}
    </section>;
}
