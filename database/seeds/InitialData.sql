
USE shalvar_market;

START TRANSACTION;

INSERT INTO categories (name, slug, sort_order, is_active)
VALUES
    ('شلوار زنانه', 'pants', 1, 1),
    ('لباس زنانه', 'clothing', 2, 1)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    is_active = 1;

INSERT INTO categories (parent_id, name, slug, sort_order, is_active)
SELECT id, 'مانتو', 'manteau', 1, 1
FROM categories WHERE slug = 'clothing'
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    parent_id = VALUES(parent_id),
    is_active = 1;

INSERT INTO categories (parent_id, name, slug, sort_order, is_active)
SELECT id, 'شومیز', 'shirt', 2, 1
FROM categories WHERE slug = 'clothing'
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    parent_id = VALUES(parent_id),
    is_active = 1;

INSERT INTO categories (parent_id, name, slug, sort_order, is_active)
SELECT id, 'تونیک', 'tunic', 3, 1
FROM categories WHERE slug = 'clothing'
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    parent_id = VALUES(parent_id),
    is_active = 1;

INSERT INTO categories (parent_id, name, slug, sort_order, is_active)
SELECT id, 'پیراهن', 'dress', 4, 1
FROM categories WHERE slug = 'clothing'
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    parent_id = VALUES(parent_id),
    is_active = 1;

INSERT INTO categories (parent_id, name, slug, sort_order, is_active)
SELECT id, 'دامن', 'skirt', 5, 1
FROM categories WHERE slug = 'clothing'
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    parent_id = VALUES(parent_id),
    is_active = 1;

INSERT INTO categories (parent_id, name, slug, sort_order, is_active)
SELECT id, 'ست لباس', 'sets', 6, 1
FROM categories WHERE slug = 'clothing'
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    parent_id = VALUES(parent_id),
    is_active = 1;

INSERT INTO products
    (category_id, name, slug, description, price, is_active)
VALUES
(
    (SELECT id FROM categories WHERE slug = 'pants'),
    'شلوار پارچه‌ای راسته',
    'straight-fabric-pants',
    'شلوار پارچه‌ای راسته با طراحی ساده و کاربردی، مناسب استفاده روزمره و استایل‌های رسمی و نیمه‌رسمی.',
    890000, 1
),
(
    (SELECT id FROM categories WHERE slug = 'pants'),
    'شلوار جین زنانه',
    'women-jeans',
    'شلوار جین زنانه با طراحی راحت و مناسب برای استایل روزمره.',
    1150000, 1
),
(
    (SELECT id FROM categories WHERE slug = 'manteau'),
    'مانتو کژوال',
    'casual-manteau',
    'مانتو کژوال با طراحی ساده و راحت برای استفاده روزمره.',
    1250000, 1
),
(
    (SELECT id FROM categories WHERE slug = 'manteau'),
    'مانتو رسمی',
    'formal-manteau',
    'مانتو رسمی با ظاهری شیک و مناسب موقعیت‌های رسمی و کاری.',
    1680000, 1
),
(
    (SELECT id FROM categories WHERE slug = 'shirt'),
    'شومیز ساده',
    'simple-shirt',
    'شومیز ساده و خوش‌پوش که به‌راحتی با انواع شلوار و دامن ست می‌شود.',
    690000, 1
),
(
    (SELECT id FROM categories WHERE slug = 'shirt'),
    'شومیز مجلسی',
    'formal-shirt',
    'شومیز مجلسی با طراحی ظریف برای استایل‌های خاص و مهمانی‌ها.',
    820000, 1
),
(
    (SELECT id FROM categories WHERE slug = 'tunic'),
    'تونیک روزمره',
    'everyday-tunic',
    'تونیک راحت و کاربردی برای استفاده روزمره و استایل‌های ساده.',
    750000, 1
),
(
    (SELECT id FROM categories WHERE slug = 'dress'),
    'پیراهن زنانه',
    'women-dress',
    'پیراهن زنانه با طراحی شیک و مناسب دورهمی‌ها و موقعیت‌های مختلف.',
    1350000, 1
),
(
    (SELECT id FROM categories WHERE slug = 'skirt'),
    'دامن چین‌دار',
    'pleated-skirt',
    'دامن چین‌دار با طراحی ظریف و قابل استفاده در استایل‌های روزمره.',
    780000, 1
),
(
    (SELECT id FROM categories WHERE slug = 'sets'),
    'ست لباس روزمره',
    'everyday-clothing-set',
    'ست لباس روزمره با ترکیبی هماهنگ برای داشتن استایلی راحت و زیبا.',
    1490000, 1
)
ON DUPLICATE KEY UPDATE
    category_id = VALUES(category_id),
    name = VALUES(name),
    description = VALUES(description),
    price = VALUES(price),
    is_active = 1;

INSERT INTO product_variants
    (product_id, size, color_name, color_hex, stock, reserved_stock, is_active)
VALUES
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '36', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '38', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '40', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '42', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '44', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '36', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '38', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '40', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '42', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '44', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '36', 'قهوه‌ای', '#795548', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '38', 'قهوه‌ای', '#795548', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '40', 'قهوه‌ای', '#795548', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '42', 'قهوه‌ای', '#795548', 0, 0, 1),
((SELECT id FROM products WHERE slug='straight-fabric-pants'), '44', 'قهوه‌ای', '#795548', 0, 0, 1),

((SELECT id FROM products WHERE slug='women-jeans'), '36', 'آبی', '#4169A1', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-jeans'), '38', 'آبی', '#4169A1', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-jeans'), '40', 'آبی', '#4169A1', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-jeans'), '42', 'آبی', '#4169A1', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-jeans'), '36', 'ذغالی', '#454545', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-jeans'), '38', 'ذغالی', '#454545', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-jeans'), '40', 'ذغالی', '#454545', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-jeans'), '42', 'ذغالی', '#454545', 0, 0, 1),

((SELECT id FROM products WHERE slug='casual-manteau'), '36', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '38', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '40', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '42', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '36', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '38', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '40', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '42', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '36', 'سبز', '#527A55', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '38', 'سبز', '#527A55', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '40', 'سبز', '#527A55', 0, 0, 1),
((SELECT id FROM products WHERE slug='casual-manteau'), '42', 'سبز', '#527A55', 0, 0, 1),

((SELECT id FROM products WHERE slug='formal-manteau'), '38', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-manteau'), '40', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-manteau'), '42', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-manteau'), '44', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-manteau'), '38', 'سرمه‌ای', '#202B45', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-manteau'), '40', 'سرمه‌ای', '#202B45', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-manteau'), '42', 'سرمه‌ای', '#202B45', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-manteau'), '44', 'سرمه‌ای', '#202B45', 0, 0, 1),

((SELECT id FROM products WHERE slug='simple-shirt'), '36', 'سفید', '#FFFFFF', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '38', 'سفید', '#FFFFFF', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '40', 'سفید', '#FFFFFF', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '42', 'سفید', '#FFFFFF', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '36', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '38', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '40', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '42', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '36', 'صورتی', '#E8A6B7', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '38', 'صورتی', '#E8A6B7', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '40', 'صورتی', '#E8A6B7', 0, 0, 1),
((SELECT id FROM products WHERE slug='simple-shirt'), '42', 'صورتی', '#E8A6B7', 0, 0, 1),

((SELECT id FROM products WHERE slug='formal-shirt'), '36', 'سفید', '#FFFFFF', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-shirt'), '38', 'سفید', '#FFFFFF', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-shirt'), '40', 'سفید', '#FFFFFF', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-shirt'), '36', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-shirt'), '38', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='formal-shirt'), '40', 'مشکی', '#222222', 0, 0, 1),

((SELECT id FROM products WHERE slug='everyday-tunic'), '38', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '40', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '42', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '44', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '38', 'سبز', '#527A55', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '40', 'سبز', '#527A55', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '42', 'سبز', '#527A55', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '44', 'سبز', '#527A55', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '38', 'آبی', '#4169A1', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '40', 'آبی', '#4169A1', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '42', 'آبی', '#4169A1', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-tunic'), '44', 'آبی', '#4169A1', 0, 0, 1),

((SELECT id FROM products WHERE slug='women-dress'), '36', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-dress'), '38', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-dress'), '40', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-dress'), '42', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-dress'), '36', 'زرشکی', '#800020', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-dress'), '38', 'زرشکی', '#800020', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-dress'), '40', 'زرشکی', '#800020', 0, 0, 1),
((SELECT id FROM products WHERE slug='women-dress'), '42', 'زرشکی', '#800020', 0, 0, 1),

((SELECT id FROM products WHERE slug='pleated-skirt'), '36', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='pleated-skirt'), '38', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='pleated-skirt'), '40', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='pleated-skirt'), '42', 'مشکی', '#222222', 0, 0, 1),
((SELECT id FROM products WHERE slug='pleated-skirt'), '36', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='pleated-skirt'), '38', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='pleated-skirt'), '40', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='pleated-skirt'), '42', 'کرم', '#D8C6A5', 0, 0, 1),

((SELECT id FROM products WHERE slug='everyday-clothing-set'), '36', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-clothing-set'), '38', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-clothing-set'), '40', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-clothing-set'), '42', 'کرم', '#D8C6A5', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-clothing-set'), '36', 'طوسی', '#808080', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-clothing-set'), '38', 'طوسی', '#808080', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-clothing-set'), '40', 'طوسی', '#808080', 0, 0, 1),
((SELECT id FROM products WHERE slug='everyday-clothing-set'), '42', 'طوسی', '#808080', 0, 0, 1)
ON DUPLICATE KEY UPDATE
    color_hex = VALUES(color_hex),
    is_active = 1;

COMMIT;
