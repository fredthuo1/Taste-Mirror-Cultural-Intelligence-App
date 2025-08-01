import { supabase } from '../lib/supabase';

export interface Notification {
  id: string;
  userId: string;
  actorId: string;
  actor?: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
  type: 'like' | 'comment' | 'follow' | 'reply' | 'mention';
  entityType: 'profile' | 'comment' | 'user';
  entityId: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export class NotificationService {
  async getNotifications(userId: string, limit: number = 50): Promise<Notification[]> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select(`
          *,
          actor:users!notifications_actor_id_fkey (
            id,
            username,
            display_name,
            avatar_url
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return data.map(notification => ({
        id: notification.id,
        userId: notification.user_id,
        actorId: notification.actor_id,
        actor: notification.actor ? {
          id: notification.actor.id,
          username: notification.actor.username,
          displayName: notification.actor.display_name,
          avatar: notification.actor.avatar_url
        } : undefined,
        type: notification.type,
        entityType: notification.entity_type,
        entityId: notification.entity_id,
        message: notification.message,
        isRead: notification.is_read,
        createdAt: notification.created_at
      }));
    } catch (error) {
      console.error('Failed to get notifications:', error);
      return [];
    }
  }

  async getUnreadCount(userId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Failed to get unread count:', error);
      return 0;
    }
  }

  async markAsRead(notificationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      throw error;
    }
  }

  async markAllAsRead(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      throw error;
    }
  }

  async createNotification(
    recipientId: string,
    actorId: string,
    type: 'like' | 'comment' | 'follow' | 'reply' | 'mention',
    entityType: 'profile' | 'comment' | 'user',
    entityId: string,
    message: string
  ): Promise<void> {
    try {
      // Don't create notification if user is acting on their own content
      if (recipientId === actorId) return;

      const { error } = await supabase.rpc('create_notification', {
        recipient_id: recipientId,
        actor_id: actorId,
        notification_type: type,
        entity_type: entityType,
        entity_id: entityId,
        message: message
      });

      if (error) throw error;
    } catch (error) {
      console.error('Failed to create notification:', error);
      // Don't throw error for notifications to avoid breaking main functionality
    }
  }

  // Helper methods for common notification types
  async createLikeNotification(recipientId: string, actorId: string, profileId: string, actorName: string): Promise<void> {
    await this.createNotification(
      recipientId,
      actorId,
      'like',
      'profile',
      profileId,
      `${actorName} liked your taste profile`
    );
  }

  async createCommentNotification(recipientId: string, actorId: string, profileId: string, actorName: string): Promise<void> {
    await this.createNotification(
      recipientId,
      actorId,
      'comment',
      'profile',
      profileId,
      `${actorName} commented on your taste profile`
    );
  }

  async createFollowNotification(recipientId: string, actorId: string, actorName: string): Promise<void> {
    await this.createNotification(
      recipientId,
      actorId,
      'follow',
      'user',
      recipientId,
      `${actorName} started following you`
    );
  }

  async createReplyNotification(recipientId: string, actorId: string, commentId: string, actorName: string): Promise<void> {
    await this.createNotification(
      recipientId,
      actorId,
      'reply',
      'comment',
      commentId,
      `${actorName} replied to your comment`
    );
  }
}

export const notificationService = new NotificationService();