ALTER TABLE public.characters ADD COLUMN slot integer NOT NULL DEFAULT 1;
ALTER TABLE public.characters ADD CONSTRAINT characters_slot_check CHECK (slot IN (1,2));
ALTER TABLE public.characters DROP CONSTRAINT characters_pkey;
ALTER TABLE public.characters ADD PRIMARY KEY (user_id, slot);
GRANT DELETE ON public.characters TO authenticated;
CREATE POLICY "Delete own character" ON public.characters FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);
REVOKE EXECUTE ON FUNCTION public.create_character(text,text,text,text[]) FROM authenticated;

CREATE FUNCTION public.create_character(_slot integer, _name text, _race text, _class text, _items text[])
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE total int; uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF _slot NOT IN (1,2) THEN RAISE EXCEPTION 'invalid slot'; END IF;
  IF length(trim(_name)) < 2 OR length(_name) > 24 THEN RAISE EXCEPTION 'invalid name'; END IF;
  IF _race NOT IN ('humano','elfo','anao','orc','tritao','gnomo','draconato','celestial','gigante','goblin','elfo_negro','quimera','gargula','golem','fada','ciborgue','vampiro','homem_fera') THEN RAISE EXCEPTION 'invalid race'; END IF;
  IF _class NOT IN ('colosso','tita_duplo','espadachim_leve','laminas_gemeas','guardiao','ceifador_agil','arcanista','lutador_marcial','mistico_corporal','alquimista_combate','atirador','domador_invocador') THEN RAISE EXCEPTION 'invalid class'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(_items) i GROUP BY i HAVING count(*) > 1) THEN RAISE EXCEPTION 'duplicate item'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(_items) i WHERE i NOT IN ('espadao','machado','adaga','espada','lanca','cajado','arco','manoplas','totem','escudo','tunica','gibao','peitoral','pocao_vida','pocao_mana','oleo','acido','antidoto')) THEN RAISE EXCEPTION 'invalid item'; END IF;
  SELECT coalesce(sum(p.price), 0) INTO total FROM unnest(_items) i
    JOIN (VALUES ('espadao',60),('machado',55),('adaga',30),('espada',35),('lanca',50),('cajado',50),('arco',55),('manoplas',35),('totem',45),('escudo',40),('tunica',35),('gibao',55),('peitoral',80),('pocao_vida',20),('pocao_mana',20),('oleo',25),('acido',30),('antidoto',15)) AS p(id, price) ON p.id = i;
  IF total > 120 THEN RAISE EXCEPTION 'not enough gold'; END IF;
  IF EXISTS (SELECT 1 FROM characters WHERE user_id = uid AND slot = _slot) THEN RAISE EXCEPTION 'slot taken'; END IF;
  INSERT INTO characters(user_id, slot, name, race, class, gold, items) VALUES (uid, _slot, trim(_name), _race, _class, 120 - total, _items);
END $$;
REVOKE EXECUTE ON FUNCTION public.create_character(integer,text,text,text,text[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_character(integer,text,text,text,text[]) TO authenticated;