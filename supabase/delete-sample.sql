-- Removes ALL sample data created by seed-sample.sql.
-- Every sample row has a slug starting with 'sample-'. Real data is not touched.
-- Run in the Supabase SQL editor.

begin;

delete from guides   where slug like 'sample-%';
-- verifications are removed automatically (on delete cascade)
delete from products where slug like 'sample-%';
delete from brands   where slug like 'sample-brand%';

commit;
