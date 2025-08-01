/*
  # Add UPDATE policy for likes table

  1. Security
    - Add policy for authenticated users to update their own likes
    - This is required for upsert operations in saveProfile/unsaveProfile
*/

CREATE POLICY "Users can update own likes"
  ON public.likes
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());