alter table photos add column original_ext text check (original_ext in ('jpg','png','webp'));
