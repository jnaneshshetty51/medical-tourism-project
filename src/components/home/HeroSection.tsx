import Link from 'next/link';

export function HeroSection() {
    return (
        <section className="bg-[#083E4B] text-white">
            <div className="container mx-auto px-5 py-14 md:py-20">
                <h1 className="max-w-3xl text-4xl md:text-5xl font-semibold leading-tight">Plan your treatment in India with expert coordination</h1>
                <p className="max-w-xl mt-5 mb-8 text-lg">Explore treatment options and get help coordinating hospital enquiries, travel and your stay.</p>
                <div className="flex flex-wrap items-center gap-5">
                    <Link href="/get-treatment-plan" className="rounded-xl bg-white px-5 py-3 font-semibold text-[#083E4B]">Get a treatment plan</Link>
                    <Link href="/treatments" className="underline py-3">Explore treatments</Link>
                </div>
            </div>
        </section>
    );
}
