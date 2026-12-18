import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { prisma } from '@medical-tourism-project/shared-utilities';

export default async function Profile({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const aliases = new Map([['manipal-bangalore', 'manipal-hospital'], ['manipal-hospital-bangalore', 'manipal-hospital']]);
    const record = await prisma.hospital.findFirst({
        where: { slug: aliases.get(slug) ?? slug, verifiedAt: { not: null } },
        select: { name: true, overview: true, slug: true, city: true, bedCount: true },
    });
    if (!record) notFound();
    if (record.slug !== slug) permanentRedirect(`/hospitals/${record.slug}`);
    return <article className="container mx-auto max-w-3xl px-5 py-12">
        <Link href="/hospitals" className="underline">Hospital directory</Link>
        <h1 className="my-5 text-4xl font-semibold">{record.name}</h1>
        {record.overview && <p>{record.overview}</p>}
        <p className="mt-4">{record.city}</p>
        {record.bedCount != null && <p>{record.bedCount} beds</p>}
        <Link href="/contact" className="btn btn-primary mt-6">Ask about this hospital</Link>
    </article>;
}
