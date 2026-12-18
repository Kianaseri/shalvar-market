USE shalvar_market;

START TRANSACTION;

SET @clothing_id = (SELECT id FROM categories WHERE slug = 'clothing' AND parent_id IS NULL LIMIT 1);

UPDATE products p
INNER JOIN categories c ON c.id = p.category_id
SET p.category_id = @clothing_id
WHERE @clothing_id IS NOT NULL
  AND (c.parent_id IS NOT NULL OR c.slug NOT IN ('pants', 'clothing'));

DELETE FROM categories
WHERE parent_id IS NOT NULL;

UPDATE categories
SET name = CASE slug
    WHEN 'pants' THEN 'شلوار'
    WHEN 'clothing' THEN 'لباس'
    ELSE name
END,
parent_id = NULL,
is_active = 1
WHERE slug IN ('pants', 'clothing');

COMMIT;
