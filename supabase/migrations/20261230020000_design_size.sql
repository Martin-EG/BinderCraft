-- save_face_design ignores unknown fields, so a design could carry any amount of extra
-- text that no account limit counts. Designs stored before this change are not checked.
alter table public.face_designs
  add constraint face_designs_region_size check (octet_length(region::text) <= 2048)
    not valid,
  add constraint face_designs_layers_size check (octet_length(layers::text) <= 32768)
    not valid;
