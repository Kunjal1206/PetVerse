import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const CommentDrawer = ({ isOpen, comments = [], onAddComment }) => {
  const { user } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || submitting) return;
    try {
      setSubmitting(true);
      await onAddComment({
        comment: commentText.trim(),
        user_name: user?.name || 'PetVerse Member'
      });
      setCommentText('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden border-t border-cream-200 bg-cream-50/80"
        >
          <div className="p-4 space-y-3">
            <div className="max-h-44 overflow-y-auto space-y-2.5 pr-1">
              {comments.length === 0 ? (
                <p className="text-xs text-charcoal-500 text-center py-2">
                  No comments yet. Send some pawsitive love!
                </p>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 rounded-xl bg-white border border-cream-200 space-y-0.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-charcoal-900">{c.user_name}</span>
                      <span className="text-charcoal-400">{c.created_at}</span>
                    </div>
                    <p className="text-xs text-charcoal-700 leading-relaxed">{c.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a kind comment..."
                className="flex-1 px-3 py-2 rounded-xl border border-cream-300 bg-white text-xs text-charcoal-900 focus:outline-none focus:border-brand-accent"
              />
              <button
                type="submit"
                disabled={!commentText.trim() || submitting}
                className="px-3 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-all shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommentDrawer;
