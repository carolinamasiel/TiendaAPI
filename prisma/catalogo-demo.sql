DO $catalogo$
DECLARE categoria_id integer;
BEGIN
  INSERT INTO public.categorias (nombre) VALUES ('Bolsos')
  ON CONFLICT (nombre) DO NOTHING;
  SELECT id_categoria INTO STRICT categoria_id FROM public.categorias WHERE nombre = 'Bolsos';
  INSERT INTO public.productos (id_categoria, codigo, nombre, precio, stock, imagen)
  VALUES
    (categoria_id, 'DEMO-BOLSO-01', 'Bolso azul', 390.00, 8, 'https://cdn.dummyjson.com/product-images/womens-bags/blue-women%27s-handbag/thumbnail.webp'),
    (categoria_id, 'DEMO-BOLSO-02', 'Bolso marrón', 460.00, 9, 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women%27s-leather-bag/thumbnail.webp'),
    (categoria_id, 'DEMO-BOLSO-03', 'Bolso clásico', 530.00, 10, 'https://cdn.dummyjson.com/product-images/womens-bags/prada-women-bag/thumbnail.webp'),
    (categoria_id, 'DEMO-BOLSO-04', 'Mochila blanca', 600.00, 11, 'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/thumbnail.webp'),
    (categoria_id, 'DEMO-BOLSO-05', 'Bolso negro', 670.00, 12, 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/thumbnail.webp')
  ON CONFLICT (codigo) DO NOTHING;
END;
$catalogo$;
