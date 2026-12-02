import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Share2,
  MapPin,
  ShieldCheck,
  Building2,
  Calendar,
  ChevronRight
} from 'lucide-react';
import BeforeAfterSlider from './BeforeAfterSlider';
import CommentDrawer from './CommentDrawer';

const StoryCard = ({ story, onLike, onAddComment, onShare }) => {
  const [commentsOpen, setCommentsOpen] = useState(false);

  const formattedDate = new Date(story.created_at || Date.now()).toLocaleDateString(
    'en-IN',
    { month: 'short', day: 'numeric', year: 'numeric' }
  );

  const handleShareClick = async () => {
    const storyUrl = `${window.location.origin}/happy-tails/${story.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${story.title} — Happy Tails on PetVerse`,
          text: `Read ${story.pet_name}'s adoption transformation on PetVerse!`,
          url: storyUrl
        });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard) {
      await navigator.clipboard.writeText(storyUrl).catch(() => {});
    }

    if (onShare) {
      onShare(story, storyUrl);
    }
  };

  return (
    <article className="rounded-3xl bg-white border border-cream-300 shadow-premium hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between">
      <div>
        {/* 1. Author Header */}
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={
                story.author_avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'
              }
              alt={story.author_name}
              className="w-10 h-10 rounded-full object-cover border border-cream-300 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h4 className="font-display font-bold text-sm text-charcoal-900 truncate">
                  {story.author_name}
                </h4>
                {story.verified_adopter && (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    <span>Verified Adopter</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-charcoal-500">
                <span className="flex items-center gap-0.5">
                  <MapPin className="w-3 h-3 text-charcoal-400" />
                  {story.city || 'India'}
                </span>
                <span>•</span>
                <span>{formattedDate}</span>
              </div>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-bold shrink-0">
            {story.category === 'Before & After Transformations'
              ? 'Transformation'
              : story.category}
          </span>
        </div>

        {/* 2. Before/After Slider or Pet Photo */}
        <BeforeAfterSlider
          beforeImage={story.before_image_url}
          afterImage={story.after_image_url}
          petName={story.pet_name}
        />

        {/* 3. Pet & Shelter Tag + Story Text */}
        <div className="p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-brand-800 bg-brand-50 border border-brand-200 px-3 py-1.5 rounded-xl">
            <Building2 className="w-3.5 h-3.5 text-brand-accent shrink-0" />
            <span>
              Adopted <strong>{story.pet_name}</strong> ({story.pet_breed}) from{' '}
              {story.shelter_name}
            </span>
          </div>

          <div className="space-y-1.5">
            <Link to={`/happy-tails/${story.id}`} className="block group">
              <h3 className="font-display font-bold text-base sm:text-lg text-charcoal-900 group-hover:text-brand-accent transition-colors leading-snug">
                {story.title}
              </h3>
            </Link>
            <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed line-clamp-3">
              {story.content}
            </p>
          </div>

          {story.adopted_date && (
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-charcoal-500">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>Gotcha Day: {story.adopted_date}</span>
            </div>
          )}

          {/* Hashtag Pills */}
          {Array.isArray(story.tags) && story.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {story.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-full bg-cream-100 border border-cream-300 text-[11px] font-semibold text-teal-800"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Engagement Bar + Expandable Comments */}
      <div>
        <div className="px-5 py-3 border-t border-cream-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onLike(story.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                story.user_has_liked
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-cream-100 text-charcoal-700 hover:bg-rose-50 hover:text-rose-700'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  story.user_has_liked ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
              <span>{story.likes || 0}</span>
            </button>

            <button
              type="button"
              onClick={() => setCommentsOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                commentsOpen
                  ? 'bg-teal-50 text-teal-800 border border-teal-200'
                  : 'bg-cream-100 text-charcoal-700 hover:bg-cream-200'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>{story.comments?.length || 0}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShareClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-charcoal-700 font-bold transition-all cursor-pointer"
              title="Share this specific story link"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            <Link
              to={`/happy-tails/${story.id}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-500 hover:text-white text-brand-800 font-bold transition-all"
            >
              <span>View Story</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <CommentDrawer
          isOpen={commentsOpen}
          comments={story.comments || []}
          onAddComment={(payload) => onAddComment(story.id, payload)}
        />
      </div>
    </article>
  );
};

export default StoryCard;
