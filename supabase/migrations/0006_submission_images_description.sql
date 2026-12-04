-- A single contribution can now attach more than one VIN etch-location
-- photo (one per reference zone) — each needs its own short location note,
-- distinct from the submission's overall description/comments.

alter table submission_images add column if not exists description text;
