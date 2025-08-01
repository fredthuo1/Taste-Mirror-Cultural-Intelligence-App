/*
  # Add notifications system

  1. New Tables
    - `notifications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references users - recipient)
      - `actor_id` (uuid, references users - who performed the action)
      - `type` (text - like, comment, follow, reply, etc.)
      - `entity_type` (text - profile, comment, user)
      - `entity_id` (uuid - id of the entity)
      - `message` (text - notification message)
      - `is_read` (boolean - read status)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on notifications table
    - Users can only see their own notifications
    - Users can update their own notifications (mark as read)
*/

-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  actor_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('like', 'comment', 'follow', 'reply', 'mention')),
  entity_type text NOT NULL CHECK (entity_type IN ('profile', 'comment', 'user')),
  entity_id uuid NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Notifications policies
CREATE POLICY "Users can read own notifications"
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON public.notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "System can create notifications"
  ON public.notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON public.notifications(type);

-- Create function to automatically create notifications
CREATE OR REPLACE FUNCTION create_notification(
  recipient_id uuid,
  actor_id uuid,
  notification_type text,
  entity_type text,
  entity_id uuid,
  message text
) RETURNS void AS $$
BEGIN
  -- Don't create notification if user is acting on their own content
  IF recipient_id != actor_id THEN
    INSERT INTO public.notifications (user_id, actor_id, type, entity_type, entity_id, message)
    VALUES (recipient_id, actor_id, notification_type, entity_type, entity_id, message);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;