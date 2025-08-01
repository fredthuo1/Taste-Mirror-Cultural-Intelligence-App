/*
  # Add comment interactions functionality

  1. New Tables
    - `comment_likes`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references users)
      - `comment_id` (uuid, references comments)
      - `created_at` (timestamp)
    - `comment_replies`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references users)
      - `comment_id` (uuid, references comments - parent comment)
      - `content` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users
*/

-- Create comment_likes table
CREATE TABLE IF NOT EXISTS public.comment_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  comment_id uuid REFERENCES public.comments(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id, comment_id)
);

-- Create comment_replies table
CREATE TABLE IF NOT EXISTS public.comment_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  comment_id uuid REFERENCES public.comments(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.comment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comment_replies ENABLE ROW LEVEL SECURITY;

-- Comment likes policies
CREATE POLICY "Users can read all comment likes"
  ON public.comment_likes
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create comment likes"
  ON public.comment_likes
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own comment likes"
  ON public.comment_likes
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Comment replies policies
CREATE POLICY "Users can read all comment replies"
  ON public.comment_replies
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create comment replies"
  ON public.comment_replies
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own comment replies"
  ON public.comment_replies
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own comment replies"
  ON public.comment_replies
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_comment_likes_comment_id ON public.comment_likes(comment_id);
CREATE INDEX IF NOT EXISTS idx_comment_likes_user_id ON public.comment_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_comment_replies_comment_id ON public.comment_replies(comment_id);
CREATE INDEX IF NOT EXISTS idx_comment_replies_user_id ON public.comment_replies(user_id);

-- Create updated_at trigger for comment_replies
CREATE TRIGGER update_comment_replies_updated_at 
  BEFORE UPDATE ON public.comment_replies 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();