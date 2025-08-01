import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Heart, Trash2, Send, User, ChevronDown, ChevronUp, Reply } from 'lucide-react';
import { Comment, UserProfile, CommentReply } from '../types';
import { profileService } from '../services/profileService';
import { useAuth } from '../contexts/AuthContext';

interface CommentsModalProps {
  profile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onCommentCountChange: (newCount: number) => void;
}

export const CommentsModal: React.FC<CommentsModalProps> = ({
  profile,
  isOpen,
  onClose,
  onCommentCountChange
}) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (isOpen) {
      loadComments();
    }
  }, [isOpen, profile.id]);

  const loadComments = async () => {
    setLoading(true);
    try {
      const commentsData = await profileService.getProfileComments(profile.id);
      
      // Load additional data for each comment
      const enhancedComments = await Promise.all(
        commentsData.map(async (comment) => {
          try {
            const [likeCount, isLiked, replyCount] = await Promise.all([
              profileService.getCommentLikes(comment.id),
              user ? profileService.isCommentLiked(user.id, comment.id) : Promise.resolve(false),
              profileService.getCommentReplyCount(comment.id)
            ]);

            return {
              id: comment.id,
              profileId: comment.profile_id,
              userId: comment.user_id,
              user: comment.users ? {
                id: comment.users.id,
                username: comment.users.username,
                displayName: comment.users.display_name,
                avatar: comment.users.avatar_url,
                location: undefined,
                joinedAt: comment.created_at,
                followerCount: 0,
                followingCount: 0,
                profileCount: 0
              } : undefined,
              content: comment.content,
              createdAt: comment.created_at,
              likeCount,
              isLiked,
              replyCount,
              replies: [],
              showReplies: false
            };
          } catch (error) {
            console.error('Error loading comment data:', error);
            // Return basic comment data if enhancement fails
            return {
              id: comment.id,
              profileId: comment.profile_id,
              userId: comment.user_id,
              user: comment.users ? {
                id: comment.users.id,
                username: comment.users.username,
                displayName: comment.users.display_name,
                avatar: comment.users.avatar_url,
                location: undefined,
                joinedAt: comment.created_at,
                followerCount: 0,
                followingCount: 0,
                profileCount: 0
              } : undefined,
              content: comment.content,
              createdAt: comment.created_at,
              likeCount: 0,
              isLiked: false,
              replyCount: 0,
              replies: [],
              showReplies: false
            };
          }
        })
      );
      
      setComments(enhancedComments);
    } catch (error) {
      console.error('Failed to load comments:', error);
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    setSubmitting(true);
    try {
      const commentData = await profileService.createComment(
        user.id,
        profile.id,
        newComment.trim()
      );

      const newCommentObj: Comment = {
        id: commentData.id,
        profileId: commentData.profile_id,
        userId: commentData.user_id,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatar: user.avatar,
          location: undefined,
          joinedAt: new Date().toISOString(),
          followerCount: 0,
          followingCount: 0,
          profileCount: 0
        },
        content: commentData.content,
        createdAt: commentData.created_at,
        likeCount: 0,
        isLiked: false,
        replyCount: 0,
        replies: [],
        showReplies: false
      };

      setComments(prev => [newCommentObj, ...prev]);
      setNewComment('');
      onCommentCountChange(comments.length + 1);
    } catch (error) {
      console.error('Failed to create comment:', error);
      // Show user-friendly error message
      alert('Failed to post comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    if (!user) return;
    
    const comment = comments.find(c => c.id === commentId);
    if (!comment) return;
    
    // Prevent double clicks
    const isCurrentlyLiked = comment.isLiked;
    
    try {
      // Optimistically update UI
      setComments(prev =>
        prev.map(c =>
          c.id === commentId
            ? {
                ...c,
                isLiked: !isCurrentlyLiked,
                likeCount: isCurrentlyLiked ? c.likeCount - 1 : c.likeCount + 1
              }
            : c
        )
      );

      if (isCurrentlyLiked) {
        await profileService.unlikeComment(user.id, commentId);
      } else {
        await profileService.likeComment(user.id, commentId);
      }
    } catch (error) {
      console.error('Failed to update comment like:', error);
      // Revert optimistic update
      setComments(prev =>
        prev.map(c =>
          c.id === commentId
            ? {
                ...c,
                isLiked: isCurrentlyLiked,
                likeCount: isCurrentlyLiked ? c.likeCount + 1 : c.likeCount - 1
              }
            : c
        )
      );
      alert('Failed to update like. Please try again.');
    }
  };

  const handleToggleReplies = async (commentId: string) => {
    const comment = comments.find(c => c.id === commentId);
    if (!comment) return;

    if (!comment.showReplies && comment.replies?.length === 0) {
      // Load replies
      try {
        setLoading(true);
        const repliesData = await profileService.getCommentReplies(commentId);
        const mappedReplies: CommentReply[] = repliesData.map(reply => ({
          id: reply.id,
          commentId: reply.comment_id,
          userId: reply.user_id,
          user: reply.users ? {
            id: reply.users.id,
            username: reply.users.username,
            displayName: reply.users.display_name,
            avatar: reply.users.avatar_url,
            location: undefined,
            joinedAt: reply.created_at,
            followerCount: 0,
            followingCount: 0,
            profileCount: 0
          } : undefined,
          content: reply.content,
          createdAt: reply.created_at,
          updatedAt: reply.updated_at
        }));

        setComments(prev =>
          prev.map(c =>
            c.id === commentId
              ? { ...c, replies: mappedReplies, showReplies: true }
              : c
          )
        );
      } catch (error) {
        console.error('Failed to load replies:', error);
        alert('Failed to load replies. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      // Toggle visibility
      setComments(prev =>
        prev.map(c =>
          c.id === commentId
            ? { ...c, showReplies: !c.showReplies }
            : c
        )
      );
    }
  };

  const handleSubmitReply = async (commentId: string) => {
    if (!user || !replyText.trim()) return;

    if (submittingReply) return; // Prevent double submission

    setSubmittingReply(true);
    try {
      const replyData = await profileService.createCommentReply(
        user.id,
        commentId,
        replyText.trim()
      );

      const newReply: CommentReply = {
        id: replyData.id,
        commentId: replyData.comment_id,
        userId: replyData.user_id,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatar: user.avatar,
          location: undefined,
          joinedAt: new Date().toISOString(),
          followerCount: 0,
          followingCount: 0,
          profileCount: 0
        },
        content: replyData.content,
        createdAt: replyData.created_at,
        updatedAt: replyData.updated_at
      };

      setComments(prev =>
        prev.map(c =>
          c.id === commentId
            ? {
                ...c,
                replies: [...(c.replies || []), newReply],
                replyCount: c.replyCount + 1,
                showReplies: true
              }
            : c
        )
      );

      setReplyText('');
      setReplyingTo(null);
    } catch (error) {
      console.error('Failed to create reply:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to post reply. Please try again.';
      alert(errorMessage);
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user) return;

    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      await profileService.deleteComment(commentId, user.id);
      setComments(prev => prev.filter(c => c.id !== commentId));
      onCommentCountChange(comments.length - 1);
    } catch (error) {
      console.error('Failed to delete comment:', error);
      alert('Failed to delete comment. Please try again.');
    }
  };

  const handleDeleteReply = async (replyId: string, commentId: string) => {
    if (!user) return;

    if (!confirm('Are you sure you want to delete this reply?')) return;

    try {
      await profileService.deleteCommentReply(replyId, user.id);
      setComments(prev =>
        prev.map(c =>
          c.id === commentId
            ? {
                ...c,
                replies: c.replies?.filter(r => r.id !== replyId) || [],
                replyCount: c.replyCount - 1
              }
            : c
        )
      );
    } catch (error) {
      console.error('Failed to delete reply:', error);
      alert('Failed to delete reply. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return diffInMinutes <= 1 ? 'just now' : `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 24 * 7) {
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <MessageCircle className="w-6 h-6 text-purple-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Comments</h2>
              <p className="text-sm text-gray-600">
                {profile.title} by {profile.user?.displayName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading comments...</p>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-12">
              <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-800 mb-2">No comments yet</h3>
              <p className="text-gray-600">Be the first to share your thoughts!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {comments.map((comment) => (
                <div key={comment.id} className="space-y-3">
                  {/* Main Comment */}
                  <div className="flex space-x-3 group">
                    <img
                      src={comment.user?.avatar || `https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&dpr=2`}
                      alt={comment.user?.displayName}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="bg-gray-50 rounded-2xl px-4 py-3">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-gray-800 text-sm">
                              {comment.user?.displayName}
                            </span>
                            <span className="text-gray-500 text-xs">
                              @{comment.user?.username}
                            </span>
                          </div>
                          {user?.id === comment.userId && (
                            <button
                              onClick={() => handleDeleteComment(comment.id)}
                              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1"
                              title="Delete comment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed">
                          {comment.content}
                        </p>
                      </div>
                      
                      {/* Comment Actions */}
                      <div className="flex items-center space-x-4 mt-2 ml-4">
                        <span className="text-xs text-gray-500">
                          {formatDate(comment.createdAt)}
                        </span>
                        <button 
                          onClick={() => handleLikeComment(comment.id)}
                          className={`text-xs transition-colors flex items-center ${
                            comment.isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                          }`}
                        >
                          <Heart className={`w-3 h-3 mr-1 ${comment.isLiked ? 'fill-current' : ''}`} />
                          {comment.likeCount > 0 && comment.likeCount}
                        </button>
                        <button 
                          onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                          className="text-xs text-gray-500 hover:text-purple-600 transition-colors flex items-center"
                        >
                          <Reply className="w-3 h-3 mr-1" />
                          Reply
                        </button>
                        {comment.replyCount > 0 && (
                          <button
                            onClick={() => handleToggleReplies(comment.id)}
                            className="text-xs text-purple-600 hover:text-purple-800 transition-colors flex items-center"
                          >
                            {comment.showReplies ? (
                              <ChevronUp className="w-3 h-3 mr-1" />
                            ) : (
                              <ChevronDown className="w-3 h-3 mr-1" />
                            )}
                            {comment.replyCount} {comment.replyCount === 1 ? 'reply' : 'replies'}
                          </button>
                        )}
                      </div>

                      {/* Reply Input */}
                      {replyingTo === comment.id && (
                        <div className="mt-3 ml-4">
                          <div className="flex space-x-2">
                            <img
                              src={user?.avatar || `https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=32&h=32&dpr=2`}
                              alt={user?.displayName}
                              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                            />
                            <div className="flex-1">
                              <div className="relative">
                                <textarea
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder={`Reply to ${comment.user?.displayName}...`}
                                  rows={2}
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm"
                                  maxLength={300}
                                />
                                <div className="flex items-center justify-between mt-2">
                                  <span className="text-xs text-gray-400">
                                    {replyText.length}/300
                                  </span>
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => {
                                        setReplyingTo(null);
                                        setReplyText('');
                                      }}
                                      className="px-3 py-1 text-xs text-gray-600 hover:text-gray-800 transition-colors"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={() => handleSubmitReply(comment.id)}
                                      disabled={!replyText.trim() || submittingReply}
                                      className="px-3 py-1 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                                    >
                                      {submittingReply ? 'Posting...' : 'Reply'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Replies */}
                      {comment.showReplies && comment.replies && comment.replies.length > 0 && (
                        <div className="mt-4 ml-8 space-y-3">
                          {comment.replies.map((reply) => (
                            <div key={reply.id} className="flex space-x-3 group">
                              <img
                                src={reply.user?.avatar || `https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=32&h=32&dpr=2`}
                                alt={reply.user?.displayName}
                                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="bg-purple-50 rounded-xl px-3 py-2">
                                  <div className="flex items-center justify-between mb-1">
                                    <div className="flex items-center space-x-2">
                                      <span className="font-semibold text-gray-800 text-xs">
                                        {reply.user?.displayName}
                                      </span>
                                      <span className="text-gray-500 text-xs">
                                        @{reply.user?.username}
                                      </span>
                                    </div>
                                    {user?.id === reply.userId && (
                                      <button
                                        onClick={() => handleDeleteReply(reply.id, comment.id)}
                                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1"
                                        title="Delete reply"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                  <p className="text-gray-700 text-xs leading-relaxed">
                                    {reply.content}
                                  </p>
                                </div>
                                <div className="flex items-center space-x-3 mt-1 ml-3">
                                  <span className="text-xs text-gray-500">
                                    {formatDate(reply.createdAt)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Comment Input */}
        {user && (
          <div className="p-6 border-t border-gray-200">
            <form onSubmit={handleSubmitComment} className="flex space-x-3">
              <img
                src={user.avatar || `https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=40&h=40&dpr=2`}
                alt={user.displayName}
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              />
              <div className="flex-1">
                <div className="relative">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    maxLength={500}
                  />
                  <div className="absolute bottom-3 right-3 flex items-center space-x-2">
                    <span className="text-xs text-gray-400">
                      {newComment.length}/500
                    </span>
                    <button
                      type="submit"
                      disabled={!newComment.trim() || submitting}
                      className="p-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}

        {!user && (
          <div className="p-6 border-t border-gray-200 text-center">
            <p className="text-gray-600">Please sign in to leave a comment</p>
          </div>
        )}
      </div>
    </div>
  );
};