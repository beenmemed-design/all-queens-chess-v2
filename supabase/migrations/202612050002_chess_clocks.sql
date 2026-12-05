-- Chess-style clocks for all newly created online rooms.
-- Existing active rooms receive the default 3+5 control and start from their
-- current side when this migration is applied. Waiting rooms remain stopped.

alter table public.multiplayer_rooms
  add column if not exists clock_state jsonb;

update public.multiplayer_rooms
set clock_state = jsonb_build_object(
  'timeControlId', '3+5',
  'initialMs', 180000,
  'incrementMs', 5000,
  'remainingMs', jsonb_build_object('A', 180000, 'B', 180000),
  'status', case
    when game_state ? 'winner' and game_state->'winner' <> 'null' then 'finished'
    when coalesce((game_state->>'isDraw')::boolean, false) then 'finished'
    when guest_token_hash is null then 'waiting'
    else 'running'
  end,
  'runningSide', case
    when guest_token_hash is not null
      and not (game_state ? 'winner' and game_state->'winner' <> 'null')
      and not coalesce((game_state->>'isDraw')::boolean, false)
    then game_state->>'turn'
    else null
  end,
  'turnStartedAt', case
    when guest_token_hash is not null
      and not (game_state ? 'winner' and game_state->'winner' <> 'null')
      and not coalesce((game_state->>'isDraw')::boolean, false)
    then (extract(epoch from now()) * 1000)::bigint
    else null
  end
)
where clock_state is null;

alter table public.multiplayer_rooms
  alter column clock_state set default
    '{"timeControlId":"3+5","initialMs":180000,"incrementMs":5000,"remainingMs":{"A":180000,"B":180000},"status":"waiting","runningSide":null,"turnStartedAt":null}'::jsonb,
  alter column clock_state set not null;

alter table public.multiplayer_rooms
  drop constraint if exists multiplayer_rooms_clock_state_check;

alter table public.multiplayer_rooms
  add constraint multiplayer_rooms_clock_state_check
  check (
    jsonb_typeof(clock_state) = 'object'
    and clock_state ? 'timeControlId'
    and clock_state->>'timeControlId' in ('1+2', '3+5', '5+5', '10+5')
    and clock_state ? 'initialMs'
    and jsonb_typeof(clock_state->'initialMs') = 'number'
    and clock_state ? 'incrementMs'
    and jsonb_typeof(clock_state->'incrementMs') = 'number'
    and clock_state ? 'status'
    and clock_state->>'status' in ('waiting', 'running', 'finished')
    and (
      (clock_state->>'timeControlId' = '1+2' and clock_state->'initialMs' = '60000'::jsonb and clock_state->'incrementMs' = '2000'::jsonb)
      or (clock_state->>'timeControlId' = '3+5' and clock_state->'initialMs' = '180000'::jsonb and clock_state->'incrementMs' = '5000'::jsonb)
      or (clock_state->>'timeControlId' = '5+5' and clock_state->'initialMs' = '300000'::jsonb and clock_state->'incrementMs' = '5000'::jsonb)
      or (clock_state->>'timeControlId' = '10+5' and clock_state->'initialMs' = '600000'::jsonb and clock_state->'incrementMs' = '5000'::jsonb)
    )
    and clock_state ? 'runningSide'
    and clock_state ? 'turnStartedAt'
    and clock_state ? 'remainingMs'
    and jsonb_typeof(clock_state->'remainingMs') = 'object'
    and case
      when jsonb_typeof(clock_state->'remainingMs'->'A') = 'number'
      then (clock_state->'remainingMs'->>'A')::numeric >= 0
      else false
    end
    and case
      when jsonb_typeof(clock_state->'remainingMs'->'B') = 'number'
      then (clock_state->'remainingMs'->>'B')::numeric >= 0
      else false
    end
    and (
      (clock_state->>'status' = 'running'
        and jsonb_typeof(clock_state->'runningSide') = 'string'
        and clock_state->>'runningSide' in ('A', 'B')
        and jsonb_typeof(clock_state->'turnStartedAt') = 'number'
        and case
          when jsonb_typeof(clock_state->'turnStartedAt') = 'number'
          then (clock_state->>'turnStartedAt')::numeric >= 0
          else false
        end)
      or
      (clock_state->>'status' in ('waiting', 'finished')
        and clock_state->'runningSide' = 'null'::jsonb
        and clock_state->'turnStartedAt' = 'null'::jsonb)
    )
  );
