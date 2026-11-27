CREATE TABLE public.characters (
  user_id uuid PRIMARY KEY,
  name text NOT NULL,
  race text NOT NULL,
  class text NOT NULL,
  gold integer NOT NULL DEFAULT 0,
  items text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.characters TO authenticated;
GRANT ALL ON public.characters TO service_role;
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own character" ON public.characters FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);

CREATE FUNCTION public.create_character(_name text, _race text, _class text, _items text[])
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE total int; uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF length(trim(_name)) < 2 OR length(_name) > 24 THEN RAISE EXCEPTION 'invalid name'; END IF;
  IF _race NOT IN ('humano','elfo','anao','orc') THEN RAISE EXCEPTION 'invalid race'; END IF;
  IF _class NOT IN ('guerreiro','mago','ladino','clerigo') THEN RAISE EXCEPTION 'invalid class'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(_items) i GROUP BY i HAVING count(*) > 1) THEN RAISE EXCEPTION 'duplicate item'; END IF;
  SELECT coalesce(sum(p.price), 0), count(p.id) INTO total FROM unnest(_items) i
    LEFT JOIN (VALUES ('capuz',15),('tunica',20),('botas',10),('couro',40),('malha',70),('adaga',25),('espada',45),('cajado',40),('arco',50),('escudo',35),('maca',40)) AS p(id, price) ON p.id = i;
  IF EXISTS (SELECT 1 FROM unnest(_items) i WHERE i NOT IN ('capuz','tunica','botas','couro','malha','adaga','espada','cajado','arco','escudo','maca')) THEN RAISE EXCEPTION 'invalid item'; END IF;
  IF total > 100 THEN RAISE EXCEPTION 'not enough gold'; END IF;
  INSERT INTO characters(user_id, name, race, class, gold, items) VALUES (uid, trim(_name), _race, _class, 100 - total, _items);
END $$;
REVOKE EXECUTE ON FUNCTION public.create_character(text,text,text,text[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_character(text,text,text,text[]) TO authenticated;