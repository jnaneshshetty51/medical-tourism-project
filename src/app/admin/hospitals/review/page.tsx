import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const queue = '/admin/hospitals/review';
const summaryFields = { id: true, slug: true, name: true, overview: true, updatedAt: true, verifiedAt: true };

async function reviewer() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) redirect('/login');
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, role: true } });
    if (!user || !['STAFF', 'SUPER_ADMIN'].includes(user.role)) redirect('/');
    return user;
}

async function decide(form: FormData) {
    'use server';
    const actor = await reviewer();
    const kind = form.get('kind');
    const decision = form.get('decision');
    const id = form.get('id');
    const revision = new Date(String(form.get('revision')));
    if ((kind !== 'Hospital' && kind !== 'Destination') || (decision !== 'publish' && decision !== 'withdraw') ||
        typeof id !== 'string' || !Number.isFinite(revision.valueOf())) redirect(queue);
    const changed = await prisma.$transaction(async tx => {
        const where = { id, updatedAt: revision, verifiedAt: decision === 'publish' ? null : { not: null } };
        const data = { verifiedAt: decision === 'publish' ? new Date() : null };
        const result = kind === 'Hospital' ? await tx.hospital.updateMany({ where, data }) : await tx.destination.updateMany({ where, data });
        if (result.count) await tx.auditLog.create({ data: { userId: actor.id, action: decision.toUpperCase(), resource: kind, resourceId: id } });
        return result.count;
    });
    for (const path of ['/hospitals', '/destinations']) {
        revalidatePath(path);
        revalidatePath(path + '/[slug]', 'page');
    }
    revalidatePath(queue);
    redirect(queue + '?result=' + (changed ? decision : 'stale'));
}

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
    await reviewer();
    const [hospitals, destinations] = await Promise.all([
        prisma.hospital.findMany({ select: { ...summaryFields, city: true, bedCount: true }, orderBy: { name: 'asc' } }),
        prisma.destination.findMany({ select: { ...summaryFields, connectivity: true }, orderBy: { name: 'asc' } }),
    ]);
    const { result } = await searchParams;
    const profiles = [...hospitals.map(h => ({ ...h, kind: 'Hospital', detail: [h.city, h.bedCount == null ? '' : h.bedCount + ' beds'].filter(Boolean).join(' · ') })),
        ...destinations.map(d => ({ ...d, kind: 'Destination', detail: d.connectivity }))];
    return <section>
        <h1 className="text-3xl font-semibold">Directory review</h1>
        <p className="my-4">Check the profile details against your source before publishing. Withdraw a profile to remove it from public listings.</p>
        {result && <p role="status">{result === 'publish' ? 'Profile published.' : result === 'withdraw' ? 'Profile withdrawn.' : 'The profile has changed. Review its current details.'}</p>}
        {!profiles.length && <p>No profiles to review.</p>}
        <ul className="space-y-4">{profiles.map(profile => <li key={profile.kind + profile.id} className="rounded-xl border bg-white p-5">
            <p>{profile.kind} · {profile.verifiedAt ? 'Published' : 'Awaiting review'}</p>
            <h2 className="text-xl font-semibold">{profile.name}</h2>
            <p>{profile.slug}</p><p>{profile.detail}</p><p>{profile.overview || 'No overview provided'}</p>
            <form action={decide} className="mt-3">
                <input type="hidden" name="kind" value={profile.kind}/><input type="hidden" name="id" value={profile.id}/>
                <input type="hidden" name="revision" value={profile.updatedAt.toISOString()}/>
                <input type="hidden" name="decision" value={profile.verifiedAt ? 'withdraw' : 'publish'}/><button type="submit" className="btn btn-outline" value={profile.verifiedAt ? 'withdraw' : 'publish'}>{profile.verifiedAt ? 'Withdraw profile' : 'Approve and publish'}</button>
            </form>
        </li>)}</ul>
    </section>;
}
