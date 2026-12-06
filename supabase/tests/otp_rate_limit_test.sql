-- Smoke test for request_otp_slot (run in SQL Editor on a non-production project, or `psql`).
-- Expected: 3 allowed (cooldown bypassed by back-dating), then a 4th blocked with reason 'limit'.
begin;
  delete from otp_send_log;
  select request_otp_slot('+919000000001');                                   -- allowed, remaining 2
  update otp_send_log set requested_at = requested_at - interval '40 seconds';
  select request_otp_slot('+919000000001');                                   -- allowed, remaining 1
  update otp_send_log set requested_at = requested_at - interval '40 seconds';
  select request_otp_slot('+919000000001');                                   -- allowed, remaining 0
  update otp_send_log set requested_at = requested_at - interval '40 seconds';
  select request_otp_slot('+919000000001');                                   -- {"allowed": false, "reason": "limit", ...}
  select request_otp_slot('+919000000002');                                   -- other number unaffected: allowed
  select request_otp_slot('12345');                                           -- invalid_phone
rollback;
