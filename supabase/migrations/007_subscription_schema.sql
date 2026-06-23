-- Migration: 007_subscription_schema.sql
-- Add subscription tracking to profiles

ALTER TABLE public.profiles 
ADD COLUMN is_pro boolean DEFAULT false,
ADD COLUMN pro_expires_at timestamp with time zone;

-- Create subscriptions table for order and payment tracking
CREATE TABLE public.subscriptions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  razorpay_order_id text NOT NULL,
  razorpay_payment_id text,
  razorpay_signature text,
  amount numeric NOT NULL,
  status text NOT NULL DEFAULT 'created', -- 'created', 'paid', 'failed'
  created_at timestamp with time zone DEFAULT now()
);

-- RLS policies for subscriptions
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions" 
ON public.subscriptions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all subscriptions" 
ON public.subscriptions FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid() AND profiles.is_admin = true
  )
);
