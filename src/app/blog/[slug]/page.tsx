import Link from 'next/link';

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const title = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    return (
        <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl">
            <div className="mb-8">
                <Link href="/blog" className="text-gray-500 hover:text-primary transition-colors text-sm font-medium inline-flex items-center gap-1">
                    &larr; Back to Blog
                </Link>
            </div>

            <h1 className="text-3xl md:text-5xl font-bold mb-6 text-primary leading-tight">{title}</h1>

            <div className="flex items-center gap-4 text-gray-500 mb-8 text-sm md:text-base">
                <span>Oct 15, 2023</span>
                <span>•</span>
                <span>5 min read</span>
            </div>

            <div className="w-full h-64 md:h-96 bg-gray-100 rounded-2xl mb-12 flex items-center justify-center text-gray-400">
                Cover Image
            </div>

            <div className="prose prose-lg max-w-none text-gray-800">
                <p className="mb-6 leading-relaxed">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                    Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                </p>

                <h2 className="text-2xl md:text-3xl font-bold mt-12 mb-4 text-primary">Understanding the Process</h2>
                <p className="mb-6 leading-relaxed">
                    Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                    Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
                </p>

                <ul className="list-disc pl-6 mb-6 space-y-2">
                    <li>Step 1: Consultation</li>
                    <li>Step 2: Travel Planning</li>
                    <li>Step 3: Treatment</li>
                </ul>

                <p className="leading-relaxed">
                    Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam.
                </p>
            </div>

            <div className="mt-16 p-8 md:p-12 bg-gray-50 rounded-2xl text-center">
                <h3 className="text-2xl font-bold mb-6">Ready to start your medical journey?</h3>
                <Link href="/get-treatment-plan" className="btn btn-primary inline-flex items-center justify-center px-8 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary-dark transition-all shadow-lg hover:shadow-xl">
                    Get a Free Treatment Plan
                </Link>
            </div>
        </div>
    );
}
