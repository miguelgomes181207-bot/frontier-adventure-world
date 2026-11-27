ALTER TABLE public.characters ADD COLUMN appearance jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE OR REPLACE FUNCTION public.create_character(_slot integer, _name text, _race text, _class text, _items text[], _appearance jsonb)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE total int; uid uuid := auth.uid(); skin text := _appearance->>'skin'; skin_ok boolean;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF _slot NOT IN (1,2) THEN RAISE EXCEPTION 'invalid slot'; END IF;
  IF length(trim(_name)) < 2 OR length(_name) > 24 THEN RAISE EXCEPTION 'invalid name'; END IF;
  IF _race NOT IN ('humano','elfo','anao','orc','tritao','gnomo','draconato','celestial','gigante','goblin','elfo_negro','quimera','gargula','golem','fada','ciborgue','vampiro','homem_fera') THEN RAISE EXCEPTION 'invalid race'; END IF;
  IF _class NOT IN ('colosso','tita_duplo','espadachim_leve','laminas_gemeas','guardiao','ceifador_agil','arcanista','lutador_marcial','mistico_corporal','alquimista_combate','atirador','domador_invocador') THEN RAISE EXCEPTION 'invalid class'; END IF;
  IF coalesce(_appearance->>'sex','') NOT IN ('m','f') THEN RAISE EXCEPTION 'invalid sex'; END IF;
  IF coalesce(_appearance->>'hair','') NOT IN ('preto','castanho','loiro','ruivo','branco','azul') THEN RAISE EXCEPTION 'invalid hair'; END IF;
  IF coalesce(_appearance->>'eyes','') NOT IN ('castanho','azul','verde','cinza','vermelho','ambar') THEN RAISE EXCEPTION 'invalid eyes'; END IF;
  IF coalesce(_appearance->>'outfit','') NOT IN ('aventureiro','clerigo','taverneiro') THEN RAISE EXCEPTION 'invalid outfit'; END IF;
  skin_ok := CASE
    WHEN _race = 'vampiro' THEN skin = 'palido'
    WHEN _race = 'goblin' THEN skin = 'goblin_verde'
    WHEN _race IN ('golem','gargula') THEN skin IN ('granito','basalto','arenito','musgo')
    WHEN _race = 'orc' THEN skin IN ('orc_verde','orc_oliva','orc_cinza')
    ELSE skin IN ('pele1','pele2','pele3','pele4','pele5','pele6') END;
  IF NOT coalesce(skin_ok, false) THEN RAISE EXCEPTION 'invalid skin'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(_items) i GROUP BY i HAVING count(*) > 1) THEN RAISE EXCEPTION 'duplicate item'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(_items) i WHERE i NOT IN ('espadao','machado','adaga','espada','lanca','cajado','arco','manoplas','totem','escudo','tunica','gibao','peitoral','pocao_vida','pocao_mana','oleo','acido','antidoto')) THEN RAISE EXCEPTION 'invalid item'; END IF;
  SELECT coalesce(sum(p.price), 0) INTO total FROM unnest(_items) i
    JOIN (VALUES ('espadao',60),('machado',55),('adaga',30),('espada',35),('lanca',50),('cajado',50),('arco',55),('manoplas',35),('totem',45),('escudo',40),('tunica',35),('gibao',55),('peitoral',80),('pocao_vida',20),('pocao_mana',20),('oleo',25),('acido',30),('antidoto',15)) AS p(id, price) ON p.id = i;
  IF total > 120 THEN RAISE EXCEPTION 'not enough gold'; END IF;
  IF EXISTS (SELECT 1 FROM characters WHERE user_id = uid AND slot = _slot) THEN RAISE EXCEPTION 'slot taken'; END IF;
  INSERT INTO characters(user_id, slot, name, race, class, gold, items, appearance)
  VALUES (uid, _slot, trim(_name), _race, _class, 120 - total, _items,
    jsonb_build_object('sex',_appearance->>'sex','skin',skin,'hair',_appearance->>'hair','eyes',_appearance->>'eyes','outfit',_appearance->>'outfit'));
END $function$;

REVOKE EXECUTE ON FUNCTION public.create_character(integer, text, text, text, text[]) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.create_character(integer, text, text, text, text[], jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_character(integer, text, text, text, text[], jsonb) TO authenticated;