CREATE OR REPLACE FUNCTION public.create_character(_name text, _race text, _class text, _items text[])
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE total int; uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF length(trim(_name)) < 2 OR length(_name) > 24 THEN RAISE EXCEPTION 'invalid name'; END IF;
  IF _race NOT IN ('humano','elfo','anao','orc','tritao','gnomo','draconato','celestial','gigante','goblin','elfo_negro','quimera','gargula','golem','fada','ciborgue','vampiro','homem_fera') THEN RAISE EXCEPTION 'invalid race'; END IF;
  IF _class NOT IN ('colosso','tita_duplo','espadachim_leve','laminas_gemeas','guardiao','ceifador_agil','arcanista','lutador_marcial','mistico_corporal','alquimista_combate','atirador','domador_invocador') THEN RAISE EXCEPTION 'invalid class'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(_items) i GROUP BY i HAVING count(*) > 1) THEN RAISE EXCEPTION 'duplicate item'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(_items) i WHERE i NOT IN ('capuz','tunica','botas','couro','malha','adaga','espada','cajado','arco','escudo','maca')) THEN RAISE EXCEPTION 'invalid item'; END IF;
  SELECT coalesce(sum(p.price), 0) INTO total FROM unnest(_items) i
    JOIN (VALUES ('capuz',15),('tunica',20),('botas',10),('couro',40),('malha',70),('adaga',25),('espada',45),('cajado',40),('arco',50),('escudo',35),('maca',40)) AS p(id, price) ON p.id = i;
  IF total > 100 THEN RAISE EXCEPTION 'not enough gold'; END IF;
  INSERT INTO characters(user_id, name, race, class, gold, items) VALUES (uid, trim(_name), _race, _class, 100 - total, _items);
END $$;