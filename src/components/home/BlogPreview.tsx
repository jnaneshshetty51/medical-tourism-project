import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

const posts = [
    {
        title: 'How the Indian Medical Visa Works for EU and US Patients',
        category: 'Visa & Travel',
        slug: 'indian-medical-visa-guide',
        image: '/images/city_bangalore.png'
    },
    {
        title: 'Understanding IVF Success Rates and Timelines in India',
        category: 'Treatment Education',
        slug: 'ivf-success-rates-india',
        image: '/images/city_mysuru.png'
    },
    {
        title: 'Coming from the GCC: What to Expect in Bangalore',
        category: 'Region Guide',
        slug: 'gcc-patient-guide-bangalore',
        image: '/images/city_mangalore.png'
    }
];

export function BlogPreview() {
    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Patient Resources</h2>
                        <p className="text-gray-600">Guides and insights for your medical journey.</p>
                    </div>
                    <Link href="/blog" className="text-primary font-semibold hover:text-primary-dark hidden md:block">
                        View all resources →
                    </Link>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {posts.map((post, idx) => (
                        <Link key={idx} href={`/blog/${post.slug}`} className="group block">
                            <div className="bg-gray-100 rounded-2xl h-48 mb-6 relative overflow-hidden">
                                <Image
                                    src={post.image}
                                    alt={post.title}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
                                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-sky-800 uppercase tracking-wide z-10">
                                    {post.category}
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-primary-dark transition-colors">
                                {post.title}
                            </h3>
                            <div className="flex items-center text-primary font-medium text-sm mt-4">
                                Read article <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="mt-8 text-center md:hidden">
                    <Link href="/blog" className="btn btn-outline w-full">
                        View all resources
                    </Link>
                </div>
            </div>
        </section>
    );
}
