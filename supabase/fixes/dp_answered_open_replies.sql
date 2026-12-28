-- Answered Club-App rows may retain planer_status = offen. No row is
-- auto-approved: only the existing authenticated planner decision can change it.
CREATE OR REPLACE FUNCTION public.kc_dp_rueckmeldung_entscheiden(p_id uuid, p_status text, p_grund text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'pg_temp'
AS $function$
declare v_org text; v_n integer; v_version integer;
begin
  if (select auth.uid()) is null then raise exception 'Anmeldung erforderlich'; end if;
  select org_id into v_org from public.kc_dp_dienst_rueckmeldung where id = p_id;
  if v_org is null then raise exception 'Rückmeldung nicht gefunden'; end if;
  if not exists (select 1 from public.kc_dp_memberships m where m.user_id = (select auth.uid()) and m.org_id = v_org and m.active is true
                 and m.role in ('admin', 'planner', 'duty_manager')) then
    raise exception 'Keine aktive dp2-Planungsberechtigung';
  end if;
  if p_status not in ('bestaetigt', 'abgelehnt') then raise exception 'Status muss bestaetigt oder abgelehnt sein'; end if;
  if p_status = 'abgelehnt' and coalesce(length(trim(p_grund)), 0) = 0 then raise exception 'Für eine Ablehnung ist ein Grund erforderlich'; end if;
  update public.kc_dp_dienst_rueckmeldung
     set planer_status = p_status, planer_grund = nullif(left(trim(coalesce(p_grund, '')), 500), ''), entschieden_von = (select auth.uid()), entschieden_am = now(),
         version = version + 1, geaendert_am = now()
   where id = p_id and ergebnis is not null and planer_status in ('offen', 'zu_bestaetigen', 'automatisch', 'bestaetigt', 'abgelehnt')
  returning version into v_version;
  get diagnostics v_n = row_count;
  return jsonb_build_object('ok', v_n = 1, 'stale', v_n = 0, 'id', p_id, 'status', p_status, 'version', v_version);
end $function$;
