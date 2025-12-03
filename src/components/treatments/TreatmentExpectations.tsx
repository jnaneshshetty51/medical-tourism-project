import { CheckCircle2, XCircle } from 'lucide-react';

export function TreatmentExpectations() {
    return (
        <section className="py-20 bg-white">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">What to Expect from Treatment in India</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Typical Stages */}
                        <div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-6">Typical Treatment Journey</h3>
                            <ul className="space-y-6 relative border-l-2 border-primary/20 pl-8 ml-3">
                                {[
                                    { title: "Evaluation", desc: "Initial consultation and review of medical reports." },
                                    { title: "Admission", desc: "Hospital admission 1-2 days prior to procedure." },
                                    { title: "Procedure", desc: "Surgery or treatment by lead specialist." },
                                    { title: "Hospital Stay", desc: "Recovery in private room with nursing care." },
                                    { title: "Hotel Stay", desc: "Post-discharge monitoring in nearby hotel." },
                                    { title: "Follow-up", desc: "Final check-up before flying back home." }
                                ].map((step, idx) => (
                                    <li key={idx} className="relative">
                                        <span className="absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-primary-light border-4 border-white shadow-sm"></span>
                                        <h4 className="font-semibold text-gray-900">{step.title}</h4>
                                        <p className="text-sm text-gray-600">{step.desc}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Inclusions & Exclusions */}
                        <div className="space-y-8">
                            <div className="bg-primary/10 rounded-2xl p-6 border border-primary/20">
                                <h3 className="text-lg font-semibold text-primary-dark mb-4 flex items-center">
                                    <CheckCircle2 className="w-5 h-5 mr-2 text-primary" />
                                    Usually Included in Packages
                                </h3>
                                <ul className="space-y-3">
                                    {[
                                        "Hospital stay (private room)",
                                        "Surgeon & Anesthetist fees",
                                        "Nursing charges",
                                        "Operation theater charges",
                                        "Standard medicines & consumables",
                                        "Airport transfers"
                                    ].map((item, idx) => (
                                        <li key={idx} className="flex items-start text-sm text-primary-dark">
                                            <span className="w-1.5 h-1.5 bg-primary-light rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                    <XCircle className="w-5 h-5 mr-2 text-gray-400" />
                                    Usually Not Included
                                </h3>
                                <ul className="space-y-3">
                                    {[
                                        "Complication costs & extra ICU days",
                                        "Personal expenses (food, telephone)",
                                        "Attendant accommodation & flights",
                                        "Visa fees",
                                        "Special implants (unless specified)"
                                    ].map((item, idx) => (
                                        <li key={idx} className="flex items-start text-sm text-gray-600">
                                            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
