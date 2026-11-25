DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
INSERT INTO public.profiles (id, username, display_name)
SELECT u.id, 'fan' || left(replace(u.id::text,'-',''), 12), coalesce(nullif(split_part(u.email,'@',1),''), 'Fan')
FROM auth.users u WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id);