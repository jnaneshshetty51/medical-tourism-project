import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { specialityBlocks } from '@/components/treatments/catalog';

export default async function TreatmentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const specialty = specialityBlocks.find(block => block.slug === slug);
    const record = specialty ? null : await prisma.treatment.findUnique({ where: { slug } });
    const neurology = slug === 'neurology';
    if (!specialty && !record && !neurology) notFound();
    const title = specialty?.title ?? record?.name ?? 'Neurology';
    const description = specialty?.desc ?? record?.overview ?? record?.tagline ??
        (neurology ? 'Explore care options for brain and spine conditions.' : '');

    return (
        <main className="min-h-screen bg-white">
            <header className="bg-primary-dark text-white py-16">
                <div className="container mx-auto max-w-4xl px-4">
                    <Link href="/treatments" className="underline">All treatments</Link>
                    <h1 className="text-4xl font-bold mt-6 mb-4">{title} in India</h1>
                    <p className="text-lg">{description}</p>
                </div>
            </header>
            <div className="container mx-auto max-w-4xl px-4 py-12">
                {specialty && (
                    <section>
                        <h2 className="text-2xl font-bold mb-4">Procedures and indicative prices</h2>
                        <ul className="divide-y border-y">
                            {specialty.procedures.map(procedure => (
                                <li key={procedure.name} className="flex justify-between gap-6 py-4">
                                    <span>{procedure.name}</span>
                                    <span>{procedure.price === 'Varies' ? 'Varies' : `From ${procedure.price}`}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                <div className="flex flex-wrap gap-4 mt-8">
                    <Link href={`/get-treatment-plan?treatment=${encodeURIComponent(slug)}`} className="btn btn-primary">Request a treatment plan</Link>
                    <Link href="/hospitals" className="btn btn-outline">Browse hospitals</Link>
                    <Link href="/contact" className="btn btn-outline">Contact our team</Link>
                </div>
            </div>
        </main>
    );
}
