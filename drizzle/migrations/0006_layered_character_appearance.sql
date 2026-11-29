CREATE OR REPLACE FUNCTION public.create_character(_slot integer, _name text, _race text, _class text, _items text[], _appearance jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE total int; uid uuid := auth.uid(); skins text[]; hairs text[]; eyes text[]; k text; normalized jsonb := '{}'::jsonb;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
 IF _slot IS NULL OR _slot NOT IN (1,2) THEN RAISE EXCEPTION 'invalid slot'; END IF;
 IF _name IS NULL OR length(trim(_name)) < 2 OR length(_name) > 24 THEN RAISE EXCEPTION 'invalid name'; END IF;
 IF _race IS NULL OR _race NOT IN ('humano','elfo','anao','orc','tritao','gnomo','draconato','celestial','gigante','goblin','elfo_negro','quimera','gargula','golem','fada','ciborgue','vampiro','homem_fera') THEN RAISE EXCEPTION 'invalid race'; END IF;
 IF _class IS NULL OR _class NOT IN ('colosso','tita_duplo','espadachim_leve','laminas_gemeas','guardiao','ceifador_agil','arcanista','lutador_marcial','mistico_corporal','alquimista_combate','atirador','domador_invocador') THEN RAISE EXCEPTION 'invalid class'; END IF;
 skins := CASE _race
 WHEN 'vampiro' THEN ARRAY['palido'] WHEN 'goblin' THEN ARRAY['goblin_verde']
 WHEN 'orc' THEN ARRAY['orc_verde','orc_oliva','orc_cinza']
 WHEN 'golem' THEN ARRAY['granito','basalto','arenito','musgo'] WHEN 'gargula' THEN ARRAY['granito','basalto','arenito','musgo']
 WHEN 'draconato' THEN ARRAY['escama_vermelha','escama_bronze','escama_verde','escama_azul']
 WHEN 'elfo_negro' THEN ARRAY['noite_cinza','noite_violeta','noite_azul']
 WHEN 'tritao' THEN ARRAY['mar_azul','mar_verde','pele1','pele2','pele3','pele4','pele5','pele6']
 WHEN 'celestial' THEN ARRAY['perolado','dourado','pele1','pele2','pele3','pele4','pele5','pele6']
 WHEN 'fada' THEN ARRAY['lilas','pele1','pele2','pele3','pele4','pele5','pele6']
 WHEN 'homem_fera' THEN ARRAY['pelo_marrom','pelo_cinza','pelo_dourado']
 WHEN 'ciborgue' THEN ARRAY['ciborgue1','ciborgue2','ciborgue3','ciborgue_cromo']
 ELSE ARRAY['pele1','pele2','pele3','pele4','pele5','pele6'] END;
 hairs := CASE WHEN _race IN ('golem','gargula') THEN ARRAY['musgo','liquen'] WHEN _race='elfo_negro' THEN ARRAY['branco','cinza','preto','azul'] ELSE ARRAY['preto','castanho','loiro','ruivo','branco','cinza','azul','rosa','verde'] END;
 eyes := CASE _race
 WHEN 'vampiro' THEN ARRAY['vermelho','ambar','violeta'] WHEN 'goblin' THEN ARRAY['ambar','vermelho','verde']
 WHEN 'golem' THEN ARRAY['brilho_azul','brilho_ambar','vermelho'] WHEN 'gargula' THEN ARRAY['brilho_azul','brilho_ambar','vermelho']
 WHEN 'draconato' THEN ARRAY['ambar','vermelho','verde','brilho_ambar']
 WHEN 'elfo_negro' THEN ARRAY['vermelho','violeta','ambar','cinza']
 WHEN 'celestial' THEN ARRAY['castanho','azul','verde','cinza','ambar','vermelho','violeta','brilho_ambar','brilho_azul']
 WHEN 'fada' THEN ARRAY['castanho','azul','verde','cinza','ambar','vermelho','violeta','brilho_azul']
 WHEN 'ciborgue' THEN ARRAY['castanho','azul','verde','cinza','ambar','vermelho','violeta','ciano']
 ELSE ARRAY['castanho','azul','verde','cinza','ambar','vermelho','violeta'] END;
 IF jsonb_typeof(_appearance) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'invalid appearance'; END IF;
 IF coalesce(_appearance->>'sex','') NOT IN ('m','f') THEN RAISE EXCEPTION 'invalid sex'; END IF;
 IF NOT (coalesce(_appearance->>'skin','') = ANY(skins)) THEN RAISE EXCEPTION 'invalid skin'; END IF;
 IF NOT (coalesce(_appearance->>'hair','') = ANY(hairs)) THEN RAISE EXCEPTION 'invalid hair'; END IF;
 IF NOT (coalesce(_appearance->>'eyes','') = ANY(eyes)) THEN RAISE EXCEPTION 'invalid eyes'; END IF;
 IF coalesce(_appearance->>'expression','') NOT IN ('neutro','sorriso','serio','bravo','surpreso','sonolento') THEN RAISE EXCEPTION 'invalid expression'; END IF;
 FOREACH k IN ARRAY ARRAY['hairStyle','shirt','pants','boots'] LOOP
  IF jsonb_typeof(_appearance->k) IS DISTINCT FROM 'number' OR coalesce(_appearance->>k,'') !~ '^[0-9]$' THEN RAISE EXCEPTION 'invalid style'; END IF;
  IF k='hairStyle' AND (_appearance->>k)::int > 8 THEN RAISE EXCEPTION 'invalid hairstyle'; END IF;
  normalized := normalized || jsonb_build_object(k,(_appearance->>k)::int);
 END LOOP;
 FOREACH k IN ARRAY ARRAY['shirtColor','pantsColor','bootsColor'] LOOP
  IF coalesce(_appearance->>k,'') NOT IN ('couro','linho','branco','preto','vinho','floresta','oliva','marinho','cinza','ocre','roxo','ferro') THEN RAISE EXCEPTION 'invalid clothing color'; END IF;
 END LOOP;
 FOREACH k IN ARRAY ARRAY['sex','skin','hair','eyes','expression','shirtColor','pantsColor','bootsColor'] LOOP normalized := normalized || jsonb_build_object(k,_appearance->>k); END LOOP;
 IF _items IS NULL OR EXISTS (SELECT 1 FROM unnest(_items) i WHERE i IS NULL OR i NOT IN ('espadao','machado','adaga','espada','lanca','cajado','arco','manoplas','totem','escudo','tunica','gibao','peitoral','pocao_vida','pocao_mana','oleo','acido','antidoto')) THEN RAISE EXCEPTION 'invalid item'; END IF;
 IF EXISTS (SELECT 1 FROM unnest(_items) i GROUP BY i HAVING count(*) > 1) THEN RAISE EXCEPTION 'duplicate item'; END IF;
 SELECT coalesce(sum(p.price),0) INTO total FROM unnest(_items) i JOIN (VALUES ('espadao',60),('machado',55),('adaga',30),('espada',35),('lanca',50),('cajado',50),('arco',55),('manoplas',35),('totem',45),('escudo',40),('tunica',35),('gibao',55),('peitoral',80),('pocao_vida',20),('pocao_mana',20),('oleo',25),('acido',30),('antidoto',15)) p(id,price) ON p.id=i;
 IF total>120 THEN RAISE EXCEPTION 'not enough gold'; END IF;
 IF EXISTS (SELECT 1 FROM public.characters WHERE user_id=uid AND slot=_slot) THEN RAISE EXCEPTION 'slot taken'; END IF;
 INSERT INTO public.characters(user_id,slot,name,race,class,gold,items,appearance) VALUES(uid,_slot,trim(_name),_race,_class,120-total,_items,normalized);
END $function$;
REVOKE EXECUTE ON FUNCTION public.create_character(integer,text,text,text,text[],jsonb) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.create_character(integer,text,text,text,text[],jsonb) TO authenticated;
COMMENT ON COLUMN public.characters.appearance IS 'Layered cosmetic appearance validated at character creation; does not change equipment or gold.';