import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  MapPin,
  ShieldCheck,
  Building2,
  Calendar,
  Send,
  CheckCircle2,
  PawPrint
} from 'lucide-react';
import Button from '../../components/common/Button';
import BeforeAfterSlider from '../../components/community/BeforeAfterSlider';
import { useAuth } from '../../context/AuthContext';
import {
  getStoryById,
  toggleStoryLike,
  addStoryComment
} from '../../services/communityService';

const StoryDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const loadStory = async () => {
      try {
        setLoading(true);
        const found = await getStoryById(id);
        setStory(found);
      } catch (err) {
        console.error('Failed to load story:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStory();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const handleLike = async () => {
    if (!story) return;
    const liked = !story.user_has_liked;
    setStory((prev) => ({
      ...prev,
      user_has_liked: liked,
      likes: Math.max(0, (prev.likes || 0) + (liked ? 1 : -1))
    }));
    await toggleStoryLike(story.id);
  };

  const handleShare = async () => {
    if (!story) return;
    const storyUrl = `${window.location.origin}/happy-tails/${story.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${story.title} — Happy Tails on PetVerse`,
          text: `Read ${story.pet_name}'s adoption journey on PetVerse!`,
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
    showToast('Story link copied to clipboard!');
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !story || submittingComment) return;
    try {
      setSubmittingComment(true);
      const created = await addStoryComment(story.id, {
        comment: commentText.trim(),
        user_name: user?.name || 'PetVerse Member'
      });
      setStory((prev) => ({
        ...prev,
        comments: [...(prev.comments || []), created]
      }));
      setCommentText('');
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-3 text-charcoal-500">
        <div className="w-9 h-9 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-medium">Loading Happy Tail story...</p>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-cream-200 text-brand-700 flex items-center justify-center mx-auto">
          <PawPrint className="w-8 h-8" />
        </div>
        <h2 className="font-display font-bold text-2xl text-charcoal-900">
          Story Not Found
        </h2>
        <p className="text-sm text-charcoal-600">
          This adoption story may have been removed or the link is incorrect.
        </p>
        <Link to="/happy-tails" className="inline-block pt-2">
          <Button variant="primary" size="md" icon={ArrowLeft}>
            Back to All Stories
          </Button>
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(story.created_at || Date.now()).toLocaleDateString(
    'en-IN',
    { month: 'long', day: 'numeric', year: 'numeric' }
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-6">
      {/* Top Back Navigation */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/happy-tails"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-cream-300 hover:bg-cream-100 text-xs font-bold text-charcoal-800 shadow-2xs transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>← Back to All Stories</span>
        </Link>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-50 border border-brand-200 hover:bg-brand-500 hover:text-white text-xs font-bold text-brand-800 transition-all cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>Share Story</span>
        </button>
      </div>

      {/* Main Story Card */}
      <article className="rounded-3xl bg-white border border-cream-300 shadow-premium overflow-hidden">
        {/* Author Header */}
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cream-200">
          <div className="flex items-center gap-3.5">
            <img
              src={
                story.author_avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'
              }
              alt={story.author_name}
              className="w-12 h-12 rounded-full object-cover border-2 border-cream-300 shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-bold text-base text-charcoal-900">
                  {story.author_name}
                </h2>
                {story.verified_adopter && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified Adopter</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-charcoal-500 mt-0.5">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-charcoal-400" />
                  {story.city || 'India'}
                </span>
                <span>•</span>
                <span>Posted {formattedDate}</span>
              </div>
            </div>
          </div>

          <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold">
            {story.category}
          </span>
        </div>

        {/* High-Res Before/After Comparison Slider */}
        <BeforeAfterSlider
          beforeImage={story.before_image_url}
          afterImage={story.after_image_url}
          petName={story.pet_name}
        />

        {/* Story Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-brand-50 border border-brand-200 text-xs font-bold text-brand-900">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-brand-accent shrink-0" />
              <span>
                Adopted <strong>{story.pet_name}</strong> ({story.pet_breed}) from{' '}
                {story.shelter_name}
              </span>
            </div>
            {story.adopted_date && (
              <div className="flex items-center gap-1.5 text-charcoal-700">
                <Calendar className="w-4 h-4 text-amber-600" />
                <span>Gotcha Day: {story.adopted_date}</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-charcoal-900 leading-tight">
              {story.title}
            </h1>
            <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed whitespace-pre-line">
              {story.content}
            </p>
          </div>

          {/* Hashtag Pills */}
          {Array.isArray(story.tags) && story.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {story.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-cream-100 border border-cream-300 text-xs font-semibold text-teal-800"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Engagement Bar */}
          <div className="pt-4 border-t border-cream-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleLike}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  story.user_has_liked
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-cream-100 text-charcoal-800 hover:bg-rose-50 hover:text-rose-700'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${
                    story.user_has_liked ? 'fill-rose-500 text-rose-500' : ''
                  }`}
                />
                <span>{story.likes || 0} Paws Up</span>
              </button>

              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cream-100 text-charcoal-800 text-xs font-bold">
                <MessageCircle className="w-4 h-4 text-teal-700" />
                <span>{story.comments?.length || 0} Comments</span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-charcoal-800 text-xs font-bold transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Copy Story Link</span>
            </button>
          </div>
        </div>
      </article>

      {/* Full Comments Section */}
      <section className="rounded-3xl bg-white border border-cream-300 shadow-premium p-6 sm:p-8 space-y-5">
        <h3 className="font-display font-bold text-lg text-charcoal-900 flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-brand-accent" />
          <span>Community Comments ({story.comments?.length || 0})</span>
        </h3>

        <form onSubmit={handleCommentSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={`Leave a kind note for ${story.author_name} & ${story.pet_name}...`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-cream-300 bg-cream-50 text-sm text-charcoal-900 focus:outline-none focus:border-brand-accent"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={submittingComment}
            disabled={!commentText.trim()}
            icon={Send}
            className="shrink-0"
          >
            Post Comment
          </Button>
        </form>

        <div className="space-y-3">
          {!story.comments || story.comments.length === 0 ? (
            <p className="text-xs text-charcoal-500 text-center py-4 bg-cream-50 rounded-2xl border border-cream-200">
              No comments yet. Be the first to celebrate {story.pet_name}'s journey!
            </p>
          ) : (
            story.comments.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-charcoal-900">{c.user_name}</span>
                  <span className="text-charcoal-400">{c.created_at}</span>
                </div>
                <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
                  {c.comment}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-emerald-700 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-500/30">
          <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
          <p className="text-xs sm:text-sm font-semibold">{toast}</p>
        </div>
      )}
    </div>
  );
};

export default StoryDetail;
