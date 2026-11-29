-- Restrict public media uploads to the image formats supported by the active editor.
-- Existing stored objects are not deleted; this only narrows future uploads.
update storage.buckets
set allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif']
where id = 'primewebs-media';
