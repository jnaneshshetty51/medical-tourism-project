'use client';

import { Facebook, Twitter, Linkedin, Link2 } from 'lucide-react';

interface ShareButtonsProps {
    url: string;
    title: string;
}

export function ShareButtons({ url, title }: ShareButtonsProps) {
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);

    const shareLinks = [
        {
            name: 'Facebook',
            icon: Facebook,
            href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
            color: 'bg-blue-600'
        },
        {
            name: 'Twitter',
            icon: Twitter,
            href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
            color: 'bg-sky-500'
        },
        {
            name: 'LinkedIn',
            icon: Linkedin,
            href: `https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedTitle}`,
            color: 'bg-blue-700'
        }
    ];

    const copyLink = () => {
        navigator.clipboard.writeText(url);
        alert('Link copied!');
    };

    return (
        <div className="flex gap-2">
            {shareLinks.map((link) => (
                <a
                    key={link.name}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${link.color} text-white p-2 rounded-full hover:opacity-90 transition-opacity`}
                    aria-label={`Share on ${link.name}`}
                >
                    <link.icon className="w-4 h-4" />
                </a>
            ))}
            <button
                onClick={copyLink}
                className="bg-gray-600 text-white p-2 rounded-full hover:opacity-90 transition-opacity"
                aria-label="Copy Link"
            >
                <Link2 className="w-4 h-4" />
            </button>
        </div>
    );
}
