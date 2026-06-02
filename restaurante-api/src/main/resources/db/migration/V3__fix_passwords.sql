-- Senha padrão: 123456 (bcrypt cost 10)
UPDATE usuarios SET senha_hash = '$2a$10$OFXogKD.EsMC1SmgzUT3X.j3CYpUHsEPWC91bpx9.7abbiBvzwJ3G' WHERE email = 'admin@restaurante.com';
UPDATE usuarios SET senha_hash = '$2a$10$GLg.xATyVSE6Gi5AtDrff.IhIkUPIEAQV5ejFIggokytQk4zXdWCe' WHERE email = 'gerente@restaurante.com';
UPDATE usuarios SET senha_hash = '$2a$10$y489UBQrtiWpw65iiO0Ff.MJMchQMBNsi/MsAGDaGWu5tZTBarqMO' WHERE email = 'garcom@restaurante.com';
UPDATE usuarios SET senha_hash = '$2a$10$WP785Uc8vp9b6RK5c.1fD.Hz/PqLAdJUYwUQw4pdoIPTWOJqZXpBO' WHERE email = 'cozinha@restaurante.com';
