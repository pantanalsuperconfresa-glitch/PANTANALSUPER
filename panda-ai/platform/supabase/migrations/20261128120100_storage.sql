-- PANDA AI — Storage privado. Caminho obrigatório: <client_id>/<pasta>/<arquivo>
-- Templates globais da agência: agency/<pasta>/<arquivo>

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('client-files', 'client-files', false, 52428800,
    array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'application/pdf', 'video/mp4', 'application/zip', 'image/vnd.adobe.photoshop', 'application/octet-stream']),
  ('agency-files', 'agency-files', false, 104857600, null)
on conflict (id) do nothing;

create or replace function public.storage_client_id(object_name text)
returns uuid language plpgsql immutable set search_path = '' as $$
declare
  first_segment text := split_part(object_name, '/', 1);
begin
  if first_segment ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return first_segment::uuid;
  end if;
  return null;
end $$;

create policy client_files_select on storage.objects for select to authenticated
  using (bucket_id = 'client-files' and public.can_read_client(public.storage_client_id(name)));
create policy client_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'client-files' and public.can_write_client(public.storage_client_id(name)));
create policy client_files_update on storage.objects for update to authenticated
  using (bucket_id = 'client-files' and public.can_write_client(public.storage_client_id(name)))
  with check (bucket_id = 'client-files' and public.can_write_client(public.storage_client_id(name)));
create policy client_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'client-files' and public.can_write_client(public.storage_client_id(name)));

create policy agency_files_select on storage.objects for select to authenticated
  using (bucket_id = 'agency-files' and public.is_agency_member());
create policy agency_files_write on storage.objects for insert to authenticated
  with check (bucket_id = 'agency-files' and public.current_agency_role() in ('owner', 'admin', 'editor'));
create policy agency_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'agency-files' and public.is_agency_admin());
