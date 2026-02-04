'use client';

import { Twitter, Facebook, Linkedin, Share2 } from 'lucide-react';

interface SocialShareProps {
  url: string;
  title: string;
  description: string;
}

export function SocialShare({ url, title, description }: SocialShareProps) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedDescription = encodeURIComponent(description);

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
  };

  const handleShare = async (platform: 'twitter' | 'facebook' | 'linkedin') => {
    const link = shareLinks[platform];
    window.open(link, '_blank', 'width=600,height=400');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: description,
          url,
        });
      } catch (err) {
        // User cancelled or error occurred
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(url);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => handleShare('twitter')}
        className="flex items-center gap-2 px-4 py-2 bg-[#1DA1F2] text-white rounded-lg hover:bg-[#1a8cd8] transition"
        aria-label="Share on Twitter"
      >
        <Twitter className="h-5 w-5" />
        <span className="hidden sm:inline">Twitter</span>
      </button>
      
      <button
        onClick={() => handleShare('facebook')}
        className="flex items-center gap-2 px-4 py-2 bg-[#1877F2] text-white rounded-lg hover:bg-[#166fe5] transition"
        aria-label="Share on Facebook"
      >
        <Facebook className="h-5 w-5" />
        <span className="hidden sm:inline">Facebook</span>
      </button>
      
      <button
        onClick={() => handleShare('linkedin')}
        className="flex items-center gap-2 px-4 py-2 bg-[#0077B5] text-white rounded-lg hover:bg-[#006399] transition"
        aria-label="Share on LinkedIn"
      >
        <Linkedin className="h-5 w-5" />
        <span className="hidden sm:inline">LinkedIn</span>
      </button>
      
      {navigator.share && (
        <button
          onClick={handleNativeShare}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
          aria-label="Share via native share"
        >
          <Share2 className="h-5 w-5" />
          <span className="hidden sm:inline">More</span>
        </button>
      )}
    </div>
  );
}
