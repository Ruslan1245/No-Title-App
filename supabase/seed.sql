-- Fictional demonstration seed. NO real identification locations anywhere.
insert into vehicles (make, model, year, body_style, status) values
 ('Toyota','Camry',2021,'Sedan','published'),('Toyota','Corolla',2019,'Sedan','published'),('Toyota','RAV4',2022,'SUV','published'),
 ('Honda','Civic',2020,'Sedan','published'),('Honda','Accord',2018,'Sedan','published'),('Honda','CR-V',2023,'SUV','published'),
 ('Ford','F-150',2021,'Pickup','published'),('Ford','Escape',2019,'SUV','published'),('Ford','Explorer',2022,'SUV','published'),
 ('Chevrolet','Silverado',2020,'Pickup','published'),('Chevrolet','Malibu',2017,'Sedan','published'),('Chevrolet','Equinox',2021,'SUV','published'),
 ('Nissan','Altima',2019,'Sedan','published'),('Nissan','Rogue',2022,'SUV','published'),
 ('BMW','3 Series',2020,'Sedan','published'),('BMW','X5',2021,'SUV','published'),
 ('Tesla','Model 3',2022,'Sedan','published'),('Tesla','Model Y',2023,'SUV','published');

-- placeholder reference points (fictional)
insert into vehicle_references (vehicle_id, zone_label, description, ref_code, status)
select v.id, z.zone, 'Demonstration placeholder — no real location shown', 'REF-' || z.zone, 'published'
from vehicles v cross join (values ('A'),('B'),('C')) as z(zone);

insert into settings (key, value) values
 ('app_name', '"NTMC — Investigator Portal"'::jsonb),
 ('pricing', '{"monthly_cents":999,"annual_cents":9900}'::jsonb),
 ('verification', '{"manual_approval":true,"periodic_reverify":true,"auto_purge_docs":true}'::jsonb);

insert into announcements (title, body) values
 ('24 new vehicle records published','Common sedans and pickups added by the community.'),
 ('Re-verification window opens next month','Have your agency confirmation ready.');

-- NOTE: create demo auth users (investigator@demo.gov / admin@demo.gov) via Supabase Auth,
-- then insert matching profiles with verification_status='approved' and memberships.status='active'.
