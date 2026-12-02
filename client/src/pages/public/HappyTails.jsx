import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Heart,
  Sparkles,
  Plus,
  CheckCircle2,
  ArrowUpDown,
  PawPrint
} from 'lucide-react';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import StoryCard from '../../components/community/StoryCard';
import ShareStoryModal from '../../components/community/ShareStoryModal';
import {
  getStories,
  createStory,
  toggleStoryLike,
  addStoryComment
} from '../../services/communityService';

const FILTER_TABS = [
  'All Stories',
  'Before & After Transformations',
  'Puppies & Kittens',
  'Senior Dogs & Cats',
  'Adoption Milestones'
];

const HappyTails = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All Stories');
  const [sortBy, setSortBy] = useState('most_liked');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const storyId = searchParams.get('storyId');
    if (storyId) {
      navigate(`/happy-tails/${storyId}`, { replace: true });
    }
  }, [searchParams, navigate]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchFeed = async () => {
    try {
      setLoading(true);
      const data = await getStories({
        category: activeCategory,
        sort: sortBy
      });
      setStories(data);
    } catch (err) {
      console.error('Failed to load Happy Tails stories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, [activeCategory, sortBy]);

  const handleCreateStory = async (payload) => {
    const newPost = await createStory(payload);
    setStories((prev) => [newPost, ...prev]);
    setActiveCategory('All Stories');
    showToast(`Your Happy Tail for ${newPost.pet_name} is now live!`);
  };

  const handleToggleLike = async (storyId) => {
    setStories((prev) =>
      prev.map((s) => {
        if (s.id !== storyId) return s;
        const liked = !s.user_has_liked;
        return {
          ...s,
          user_has_liked: liked,
          likes: Math.max(0, (s.likes || 0) + (liked ? 1 : -1))
        };
      })
    );
    await toggleStoryLike(storyId);
  };

  const handleAddComment = async (storyId, commentData) => {
    const created = await addStoryComment(storyId, commentData);
    setStories((prev) =>
      prev.map((s) => {
        if (s.id !== storyId) return s;
        return {
          ...s,
          comments: [...(s.comments || []), created]
        };
      })
    );
  };

  const handleShare = () => {
    showToast('Story link copied to clipboard!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-20">
      {/* 1. Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-teal-700 text-white p-8 sm:p-12 shadow-xl">
        <div className="absolute -right-12 -top-12 opacity-10 pointer-events-none">
          <PawPrint className="w-80 h-80" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-bold text-amber-200 border border-white/20">
              <Heart className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              <span>Verified Post-Adoption Community</span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight">
              Happy Tails Community
            </h1>

            <p className="text-sm sm:text-base text-cream-100 leading-relaxed">
              Real stories from real forever homes. See how love and a second chance transformed these rescues.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsShareOpen(true)}
              className="px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-charcoal-950 font-extrabold text-sm shadow-lg hover:shadow-xl transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Share Your Story</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Filter Tabs & Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveCategory(tab)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                activeCategory === tab
                  ? 'bg-brand-500 text-white border-brand-500 shadow-sm'
                  : 'bg-white border-cream-300 text-charcoal-700 hover:bg-cream-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
          <ArrowUpDown className="w-3.5 h-3.5 text-charcoal-500" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-cream-300 rounded-xl px-3 py-2 text-xs font-bold text-charcoal-800 focus:outline-none focus:border-brand-accent cursor-pointer"
          >
            <option value="most_liked">Most Liked</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      {/* 3. Stories Grid */}
      {loading ? (
        <div className="py-20 text-center text-sm text-charcoal-500 space-y-3">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p>Loading heartwarming rescue stories...</p>
        </div>
      ) : stories.length === 0 ? (
        <EmptyState
          title="No stories in this category yet"
          description="Be the first verified adopter to share a rescue milestone in this category!"
          actionLabel="Share Your Story"
          onAction={() => setIsShareOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {stories.map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              onLike={handleToggleLike}
              onAddComment={handleAddComment}
              onShare={handleShare}
            />
          ))}
        </div>
      )}

      {/* Share Story Modal */}
      {isShareOpen && (
        <ShareStoryModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          onSubmitStory={handleCreateStory}
        />
      )}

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

export default HappyTails;
