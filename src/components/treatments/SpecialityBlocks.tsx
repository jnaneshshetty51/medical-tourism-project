import Link from 'next/link';

import { specialityBlocks } from './catalog';

export function SpecialityBlocks() {
    return (
        <section className="py-20 bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {specialityBlocks.map((block) => (
                        <div key={block.slug} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                            <div className="mb-6">
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">{block.title}</h3>
                                <p className="text-gray-600">{block.desc}</p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {block.procedures.map((proc) => (
                                    <Link
                                        key={proc.name}
                                        href={`/treatments/${block.slug}`}
                                        className="flex flex-col p-3 rounded-xl bg-gray-50 hover:bg-primary/10 border border-transparent hover:border-primary/20 transition-all group"
                                    >
                                        <span className="font-medium text-gray-900 group-hover:text-primary-dark text-sm mb-1">{proc.name}</span>
                                        <span className="text-xs text-gray-500">From: {proc.price} (indicative)</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
