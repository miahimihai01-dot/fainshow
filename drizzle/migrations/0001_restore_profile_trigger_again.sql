DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
DO $$ DECLARE u record; BEGIN
  FOR u IN SELECT * FROM auth.users WHERE id NOT IN (SELECT id FROM public.profiles) LOOP
    PERFORM 1; 
    EXECUTE 'SELECT 1';
    INSERT INTO public.profiles (id, username, display_name)
    VALUES (u.id, 'user' || substr(replace(u.id::text,'-',''),1,8), coalesce(split_part(u.email,'@',1),'Utilizator'))
    ON CONFLICT DO NOTHING;
  END LOOP;
END $$;