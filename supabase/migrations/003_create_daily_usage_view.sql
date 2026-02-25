-- View for daily usage rate limiting
CREATE OR REPLACE VIEW public.daily_usage AS
SELECT
  user_id,
  DATE(created_at) AS usage_date,
  COUNT(*) AS usage_count
FROM public.usage_logs
WHERE created_at >= CURRENT_DATE
GROUP BY user_id, DATE(created_at);
