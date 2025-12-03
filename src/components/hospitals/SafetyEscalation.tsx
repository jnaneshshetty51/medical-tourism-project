import { ShieldAlert } from 'lucide-react';

export function SafetyEscalation() {
    return (
        <section className="py-12 bg-amber-50 border-y border-amber-100">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto flex items-start gap-4">
                    <div className="p-3 bg-amber-100 rounded-full flex-shrink-0 hidden sm:block">
                        <ShieldAlert className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-amber-900 mb-2">Your safety is our priority</h3>
                        <p className="text-amber-800 mb-3">
                            If at any point you feel uncomfortable or need a second opinion, your AstraVeda Global Care case manager can help you:
                        </p>
                        <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm font-medium text-amber-700">
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
                                Get a second opinion
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
                                Review billing summary
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
                                Explore transfer options
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}
