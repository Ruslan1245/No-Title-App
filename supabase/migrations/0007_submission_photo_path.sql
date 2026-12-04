-- A submission's general vehicle photo (becomes the vehicle's hero image on
-- approval) is a separate concern from its VIN etch-location zone photos
-- (stored per-row in submission_images) — give it its own column instead of
-- conflating the two in submission_images.

alter table submissions add column if not exists photo_path text;
