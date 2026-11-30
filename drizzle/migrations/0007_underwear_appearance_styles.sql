DO $migration$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.create_character(integer,text,text,text,text[],jsonb)'::regprocedure) INTO definition;
 IF position('''^[0-9]$''' in definition) = 0 THEN RAISE EXCEPTION 'Appearance validation differs from expected definition'; END IF;
 definition := replace(definition, '''^[0-9]$''', '''^([0-9]|10)$''');
 EXECUTE definition;
END $migration$;
REVOKE EXECUTE ON FUNCTION public.create_character(integer,text,text,text,text[],jsonb) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.create_character(integer,text,text,text,text[],jsonb) TO authenticated;