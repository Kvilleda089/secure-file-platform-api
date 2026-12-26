-- Datos de prueba: todos los usuarios y áreas son ficticios.
-- Contraseña de los usuarios de prueba: ver README.

INSERT INTO "roles" ("code", "name", "hierarchy_level", "requires_area", "manages_areas")
VALUES
  ('STANDARD', 'Usuario estándar', 1, true, false),
  ('AREA_HEAD', 'Jefe de área', 2, true, false),
  ('MANAGER', 'Gerente', 3, false, true),
  ('ADMIN', 'Administrador', 4, false, false)
ON CONFLICT DO NOTHING;

INSERT INTO "areas" ("name")
VALUES ('Finanzas'), ('Operaciones')
ON CONFLICT DO NOTHING;

INSERT INTO "users" ("first_name", "last_name", "username", "email", "password_hash", "role_id", "area_id")
SELECT u.first_name, u.last_name, u.username, u.email,
  '$argon2id$v=19$m=65536,t=3,p=4$NkHE/2V+BLJK21T+WBOT+A$LpHbLmt22g+8nOz8/je625a+GUFyqL3sdiCHw9baj4U',
  r."id", a."id"
FROM (VALUES
  ('Ana', 'Administradora', 'AA0001', 'admin@example.com', 'ADMIN', NULL),
  ('Gabriel', 'Gerente', 'GG0002', 'gerente@example.com', 'MANAGER', NULL),
  ('Julia', 'Jefa', 'JJ0003', 'jefe.finanzas@example.com', 'AREA_HEAD', 'Finanzas'),
  ('Elena', 'Estándar', 'EE0004', 'estandar.finanzas@example.com', 'STANDARD', 'Finanzas'),
  ('Oscar', 'Operativo', 'OO0005', 'estandar.operaciones@example.com', 'STANDARD', 'Operaciones')
) AS u(first_name, last_name, username, email, role_code, area_name)
JOIN "roles" r ON r."code" = u.role_code
LEFT JOIN "areas" a ON a."name" = u.area_name
ON CONFLICT DO NOTHING;

-- El gerente tiene a cargo el área de Finanzas
INSERT INTO "manager_areas" ("user_id", "area_id")
SELECT u."id", a."id"
FROM "users" u
CROSS JOIN "areas" a
WHERE u."email" = 'gerente@example.com' AND a."name" = 'Finanzas'
ON CONFLICT DO NOTHING;