'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
    {
        title: "World-Class Medical Treatment",
        subtitle: "Coordinated End-to-End",
        description: "Connect with India's top accredited hospitals. Transparent pricing, expert care, and complete travel coordination.",
        cta: "Get Free Treatment Plan",
        ctaLink: "/get-treatment-plan",
        bgGradient: "from-primary via-primary-light to-primary-dark",
        image: "/images/hero_slide_1.png"
    },
    {
        title: "Seamless Medical Journey",
        subtitle: "We Handle Everything",
        description: "From visa support to post-treatment care, your dedicated case manager guides you through every step.",
        cta: "See How It Works",
        ctaLink: "/how-it-works",
        bgGradient: "from-primary-dark via-primary to-primary-light",
        image: "/images/hero_slide_2.png"
    },
    {
        title: "Save Up to 70% on Treatment",
        subtitle: "Without Compromising Quality",
        description: "Access world-class medical care at a fraction of the cost. Compare treatment costs and see the difference.",
        cta: "Compare Costs",
        ctaLink: "/cost-comparison",
        bgGradient: "from-primary-light via-primary to-secondary",
        image: "/images/hero_slide_3.png"
    },
    {
        title: "Trusted by Thousands",
        subtitle: "98% Patient Satisfaction",
        description: "Join over 5,000 successful patients who found healing and hope through our coordinated care.",
        cta: "Read Success Stories",
        ctaLink: "/testimonials",
        bgGradient: "from-secondary via-primary-light to-primary",
        image: "/images/hero_slide_4.png"
    }
];

export function HeroSection() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        if (isPaused) return;

        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [isPaused]);

    const goToSlide = (index: number) => {
        setCurrentSlide(index);
    };

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };

    return (
        <section
            className="relative h-[600px] md:h-[700px] overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Slides */}
            {slides.map((slide, index) => (
                <div
                    key={index}
                    className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0'
                        }`}
                >
                    {/* Background Image */}
                    <div className="absolute inset-0">
                        <Image
                            src={slide.image}
                            alt={slide.title}
                            fill
                            className="object-cover"
                            priority={index === 0}
                        />
                        {/* Dark overlay for text readability */}
                        <div className="absolute inset-0 bg-black/50"></div>
                    </div>

                    {/* Gradient Overlay */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${slide.bgGradient} opacity-60`}>
                        {/* Overlay pattern */}
                        <div className="absolute inset-0 opacity-10" style={{
                            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                            backgroundSize: '40px 40px'
                        }}></div>
                    </div>

                    {/* Content */}
                    <div className="container mx-auto px-4 relative h-full flex items-center z-10">
                        <div className="max-w-3xl text-white space-y-6 animate-fadeIn">
                            <div className="inline-block px-4 py-2 bg-secondary/20 backdrop-blur-sm rounded-full border border-secondary/30">
                                <span className="text-secondary font-medium text-sm">{slide.subtitle}</span>
                            </div>
                            <h1 className="text-5xl md:text-6xl lg:text-7xl font-heading font-bold leading-tight">
                                {slide.title}
                            </h1>
                            <p className="text-xl md:text-2xl text-white/90 max-w-2xl font-body">
                                {slide.description}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                <Link
                                    href={slide.ctaLink}
                                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-secondary hover:bg-secondary/90 text-primary-dark font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl hover:scale-105"
                                >
                                    {slide.cta}
                                    <ArrowRight className="w-5 h-5" />
                                </Link>
                                <Link
                                    href="/treatments"
                                    className="inline-flex items-center justify-center px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border-2 border-white/30 backdrop-blur-sm transition-all"
                                >
                                    Explore Treatments
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            {/* Navigation Arrows */}
            <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full border border-white/30 transition-all group"
                aria-label="Previous slide"
            >
                <ChevronLeft className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
            </button>
            <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full border border-white/30 transition-all group"
                aria-label="Next slide"
            >
                <ChevronRight className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
            </button>

            {/* Navigation Dots */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`transition-all ${index === currentSlide
                            ? 'w-12 bg-secondary'
                            : 'w-3 bg-white/40 hover:bg-white/60'
                            } h-3 rounded-full`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </section>
    );
}
