import React, { useState } from 'react';
import { Flag, MessageSquare, Reply, Send, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { formatRelativeDate } from '../utils/formatters';

interface CommentThreadProps {
  targetType: 'bug' | 'requirement' | 'review';
  targetId: string;
}

export const CommentThread: React.FC<CommentThreadProps> = ({ targetType, targetId }) => {
  const { profile } = useAuth();
  const { comments, addComment, flagContent } = useData();
  const [body, setBody] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const threadComments = comments.filter(
    (c) => c.target_type === targetType && c.target_id === targetId,
  );
  const topLevel = threadComments.filter((c) => !c.parent_id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    const res = await addComment({
      targetType,
      targetId,
      body,
      parentId: replyTo,
    });
    setSubmitting(false);
    if (res.error) {
      setFeedback(res.error);
    } else {
      setBody('');
      setReplyTo(null);
    }
  };

  const handleFlag = async (commentId: string, previewText: string) => {
    const res = await flagContent({
      targetType: 'comment',
      targetId: commentId,
      targetTitle: previewText.slice(0, 60),
      reason: 'Reported by community member for review',
    });
    setFeedback(res.error ? res.error : 'Comment flagged for moderation review.');
  };

  return (
    <section className="glass-panel rounded-3xl p-6 sm:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-cyan-400" />
          <h3 className="font-display text-lg font-bold text-white">
            Community Discussion ({threadComments.length})
          </h3>
        </div>
      </div>

      {profile ? (
        <form onSubmit={handleSubmit} className="mb-8 space-y-3">
          {replyTo && (
            <div className="flex items-center justify-between rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-200">
              <span>Replying to a comment</span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="font-medium text-pink-300 hover:underline"
              >
                Cancel
              </button>
            </div>
          )}
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder="Share constructive feedback, edge cases, or implementation notes..."
            className="w-full rounded-2xl border border-white/10 bg-[#070817] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            required
          />
          <div className="flex items-center justify-between gap-3">
            {feedback ? (
              <p className="text-xs text-cyan-300">{feedback}</p>
            ) : (
              <span className="text-xs text-slate-400">
                Posting as <strong className="text-slate-200">@{profile.username}</strong>
              </span>
            )}
            <button
              type="submit"
              disabled={submitting || !body.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:brightness-110 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-sm text-slate-300">
          <Link to="/login" className="font-semibold text-cyan-300 hover:underline">
            Sign in
          </Link>{' '}
          to join the discussion, reply to contributors, or upvote solutions.
        </div>
      )}

      {threadComments.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          No comments yet. Start the conversation!
        </p>
      ) : (
        <div className="space-y-4">
          {topLevel.map((comment) => {
            const replies = threadComments.filter((r) => r.parent_id === comment.id);
            return (
              <div
                key={comment.id}
                className="rounded-2xl border border-white/10 bg-[#08091b]/80 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-600/40 to-pink-600/40 text-xs font-bold text-white">
                      {comment.author_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">
                          {comment.author_name}
                        </span>
                        <span className="text-xs text-slate-400">@{comment.author_username}</span>
                        {comment.is_official_dev_reply && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-300">
                            <ShieldCheck className="h-3 w-3" />
                            Developer Reply
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {formatRelativeDate(comment.created_at)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {profile && (
                      <>
                        <button
                          type="button"
                          onClick={() => setReplyTo(comment.id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-white/5 hover:text-white"
                        >
                          <Reply className="h-3 w-3" />
                          Reply
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFlag(comment.id, comment.body)}
                          title="Report comment"
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <Flag className="h-3 w-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                  {comment.body}
                </p>

                {replies.length > 0 && (
                  <div className="mt-4 space-y-3 border-l-2 border-violet-500/30 pl-4">
                    {replies.map((reply) => (
                      <div key={reply.id} className="rounded-xl bg-white/[0.02] p-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white">
                            {reply.author_name}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            @{reply.author_username}
                          </span>
                          {reply.is_official_dev_reply && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300">
                              Dev
                            </span>
                          )}
                          <span className="text-[11px] text-slate-500">
                            {formatRelativeDate(reply.created_at)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          {reply.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
