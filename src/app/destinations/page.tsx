import Link from 'next/link';
import { prisma } from '@medical-tourism-project/shared-utilities';

export const metadata = { title: 'Destination directory' };

export default async function Directory({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const params = await searchParams;
    const query = typeof params.q === 'string' ? params.q.trim() : '';

    const records = await prisma.destination.findMany({
        where: { verifiedAt: { not: null }, name: { contains: query },  },
        select: { id: true, name: true, slug: true,  },
        orderBy: { name: 'asc' },
    });
    return <section className="container mx-auto max-w-5xl px-5 py-12">
        <h1 className="text-4xl font-semibold">Destination directory</h1>
        <form role="search" action="/destinations" className="my-6 flex flex-wrap items-end gap-3">
            <label>Search by name<input key={query} name="q" type="search" defaultValue={query} className="block rounded-lg border p-3" /></label>

            <button className="btn btn-primary">Search</button>
            <Link href="/destinations" className="underline">Clear filters</Link>
        </form>
        <p role="status">{records.length} {records.length === 1 ? 'destination' : 'destinations'}</p>
        {records.length ? <ul className="my-5 grid gap-4 md:grid-cols-2">{records.map(record =>
            <li key={record.id} className="rounded-xl border p-5"><Link className="text-xl underline" href={`/destinations/${record.slug}`}>{record.name}</Link></li>
        )}</ul> : <p className="my-5">No reviewed profiles available for this selection. <Link href="/contact" className="underline">Ask the coordination team</Link>.</p>}
    </section>;
}
