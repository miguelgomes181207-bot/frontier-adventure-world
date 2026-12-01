ALTER TABLE public.characters
  ADD COLUMN xp integer NOT NULL DEFAULT 0,
  ADD COLUMN level integer NOT NULL DEFAULT 1,
  ADD COLUMN stat_points integer NOT NULL DEFAULT 0,
  ADD COLUMN bonus_stats jsonb NOT NULL DEFAULT '{"atq":0,"def":0,"agi":0,"int":0}'::jsonb,
  ADD COLUMN equipment jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN visited text[] NOT NULL DEFAULT '{}';

CREATE OR REPLACE FUNCTION public.complete_location(_slot integer, _location text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.characters%ROWTYPE; gain integer := 100;
  all_locs text[] := ARRAY['gate','market','guild','temple','castle','district'];
BEGIN
  IF NOT (_location = ANY(all_locs)) THEN RAISE EXCEPTION 'Local inválido'; END IF;
  SELECT * INTO c FROM public.characters WHERE user_id = auth.uid() AND slot = _slot FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Personagem não encontrado'; END IF;
  IF _location = ANY(c.visited) THEN RETURN; END IF;
  c.visited := array_append(c.visited, _location);
  IF all_locs <@ c.visited THEN gain := gain + 1000; END IF;
  c.xp := c.xp + gain;
  WHILE c.xp >= 100 LOOP c.xp := c.xp - 100; c.level := c.level + 1; c.stat_points := c.stat_points + 3; END LOOP;
  UPDATE public.characters SET visited = c.visited, xp = c.xp, level = c.level, stat_points = c.stat_points
    WHERE user_id = auth.uid() AND slot = _slot;
END $$;

CREATE OR REPLACE FUNCTION public.spend_stat_point(_slot integer, _attr text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _attr NOT IN ('atq','def','agi','int') THEN RAISE EXCEPTION 'Atributo inválido'; END IF;
  UPDATE public.characters
    SET stat_points = stat_points - 1,
        bonus_stats = jsonb_set(bonus_stats, ARRAY[_attr], to_jsonb(COALESCE((bonus_stats->>_attr)::int, 0) + 1))
    WHERE user_id = auth.uid() AND slot = _slot AND stat_points > 0;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sem pontos disponíveis'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.equip_item(_slot integer, _equip_slot text, _item text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.characters%ROWTYPE; allowed text[];
BEGIN
  allowed := CASE _equip_slot
    WHEN 'capacete' THEN ARRAY[]::text[]
    WHEN 'peitoral' THEN ARRAY['tunica','gibao','peitoral']
    WHEN 'luvas' THEN ARRAY['manoplas']
    WHEN 'calca' THEN ARRAY[]::text[]
    WHEN 'botas' THEN ARRAY[]::text[]
    WHEN 'acessorio' THEN ARRAY['escudo','totem']
    ELSE NULL END;
  IF allowed IS NULL THEN RAISE EXCEPTION 'Espaço inválido'; END IF;
  SELECT * INTO c FROM public.characters WHERE user_id = auth.uid() AND slot = _slot FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Personagem não encontrado'; END IF;
  IF _item IS NULL THEN
    UPDATE public.characters SET equipment = equipment - _equip_slot WHERE user_id = auth.uid() AND slot = _slot;
    RETURN;
  END IF;
  IF NOT (_item = ANY(allowed)) OR NOT (_item = ANY(c.items)) THEN RAISE EXCEPTION 'Item não pode ser equipado'; END IF;
  UPDATE public.characters SET equipment = jsonb_set(equipment, ARRAY[_equip_slot], to_jsonb(_item))
    WHERE user_id = auth.uid() AND slot = _slot;
END $$;

REVOKE EXECUTE ON FUNCTION public.complete_location(integer, text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.spend_stat_point(integer, text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.equip_item(integer, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.complete_location(integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.spend_stat_point(integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.equip_item(integer, text, text) TO authenticated;