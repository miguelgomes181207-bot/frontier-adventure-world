UPDATE public.characters
SET equipment = (equipment - 'acessorio' - 'luvas') || jsonb_strip_nulls(jsonb_build_object(
  'mao_esquerda', equipment->'acessorio',
  'mao_direita', equipment->'luvas'
))
WHERE equipment->>'acessorio' IN ('escudo', 'totem')
   OR equipment->>'luvas' = 'manoplas';

CREATE OR REPLACE FUNCTION public.complete_location(_slot integer, _location text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  c public.characters%ROWTYPE;
  gain integer := 100;
  kingdom_locs text[] := ARRAY['gate','market','guild','temple','castle','district'];
  forest_locs text[] := ARRAY['forest_trail','forest_creek','forest_shrine','forest_heart'];
  group_locs text[];
BEGIN
  IF _location = ANY(kingdom_locs) THEN
    group_locs := kingdom_locs;
  ELSIF _location = ANY(forest_locs) THEN
    group_locs := forest_locs;
  ELSE
    RAISE EXCEPTION 'Local inválido';
  END IF;
  SELECT * INTO c FROM public.characters WHERE user_id = auth.uid() AND slot = _slot FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Personagem não encontrado'; END IF;
  IF _location = ANY(c.visited) THEN RETURN; END IF;
  c.visited := array_append(c.visited, _location);
  IF group_locs <@ c.visited THEN gain := gain + 1000; END IF;
  c.xp := c.xp + gain;
  WHILE c.xp >= 100 LOOP
    c.xp := c.xp - 100;
    c.level := c.level + 1;
    c.stat_points := c.stat_points + 3;
  END LOOP;
  UPDATE public.characters SET visited = c.visited, xp = c.xp, level = c.level, stat_points = c.stat_points
    WHERE user_id = auth.uid() AND slot = _slot;
END $$;

CREATE OR REPLACE FUNCTION public.equip_item(_slot integer, _equip_slot text, _item text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  c public.characters%ROWTYPE;
  allowed text[];
  other_hand text;
BEGIN
  allowed := CASE _equip_slot
    WHEN 'colar' THEN ARRAY[]::text[]
    WHEN 'capacete' THEN ARRAY[]::text[]
    WHEN 'anel' THEN ARRAY[]::text[]
    WHEN 'peitoral' THEN ARRAY['tunica','gibao','peitoral']
    WHEN 'luvas' THEN ARRAY[]::text[]
    WHEN 'calca' THEN ARRAY[]::text[]
    WHEN 'botas' THEN ARRAY[]::text[]
    WHEN 'acessorio' THEN ARRAY[]::text[]
    WHEN 'mao_esquerda' THEN ARRAY['espadao','machado','adaga','espada','lanca','cajado','arco','manoplas','totem','escudo']
    WHEN 'mao_direita' THEN ARRAY['espadao','machado','adaga','espada','lanca','cajado','arco','manoplas','totem','escudo']
    ELSE NULL END;
  IF allowed IS NULL THEN RAISE EXCEPTION 'Espaço inválido'; END IF;
  SELECT * INTO c FROM public.characters WHERE user_id = auth.uid() AND slot = _slot FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Personagem não encontrado'; END IF;
  IF _item IS NULL THEN
    UPDATE public.characters SET equipment = equipment - _equip_slot WHERE user_id = auth.uid() AND slot = _slot;
    RETURN;
  END IF;
  IF NOT (_item = ANY(allowed)) OR NOT (_item = ANY(c.items)) THEN RAISE EXCEPTION 'Item não pode ser equipado'; END IF;
  other_hand := CASE _equip_slot WHEN 'mao_esquerda' THEN 'mao_direita' WHEN 'mao_direita' THEN 'mao_esquerda' ELSE '' END;
  IF other_hand <> '' AND c.equipment->>other_hand = _item THEN RAISE EXCEPTION 'O mesmo item já está na outra mão'; END IF;
  UPDATE public.characters SET equipment = jsonb_set(equipment, ARRAY[_equip_slot], to_jsonb(_item))
    WHERE user_id = auth.uid() AND slot = _slot;
END $$;

REVOKE EXECUTE ON FUNCTION public.complete_location(integer, text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.equip_item(integer, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.complete_location(integer, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.equip_item(integer, text, text) TO authenticated;