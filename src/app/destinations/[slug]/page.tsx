import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@medical-tourism-project/shared-utilities';

export default async function Profile({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;

    const record = await prisma.destination.findFirst({
        where: { slug: slug, verifiedAt: { not: null } },
        select: { name: true, overview: true, slug: true, connectivity: true, hospitals: { where: { verifiedAt: { not: null } }, select: { name: true, slug: true } } },
    });
    if (!record) notFound();

    return <article className="container mx-auto max-w-3xl px-5 py-12">
        <Link href="/destinations" className="underline">Destination directory</Link>
        <h1 className="my-5 text-4xl font-semibold">{record.name}</h1>
        {record.overview && <p>{record.overview}</p>}
        <p className="mt-4">{record.connectivity}</p>
        <ul>{record.hospitals.map(h => <li key={h.slug}><Link className="underline" href={`/hospitals/${h.slug}`}>{h.name}</Link></li>)}</ul>
        <Link href="/contact" className="btn btn-primary mt-6">Ask about this destination</Link>
    </article>;
}
