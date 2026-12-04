-- ZonaRatona 2.0 - Base de datos MySQL 8
-- Esquema + datos iniciales. Es equivalente a lo que crea Hibernate (ddl-auto=update) y DataSeeder
-- al iniciar el backend; sirve para importarlo manualmente (por ejemplo en AWS RDS):
--   mysql -h <endpoint-rds> -u <usuario> -p < bbdd/zonaratona.sql
-- Contrasenas de prueba (hash BCrypt): admin = Admin123 | resto de usuarios = User123, Maxchan = Maxito69

CREATE DATABASE IF NOT EXISTS zonaratona CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE zonaratona;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS carrito_items, carritos, orden_items, ordenes, mensajes, productos, categorias, usuarios;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE categorias (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(500),
  limite_por_producto INT NOT NULL,
  imagen VARCHAR(1000)
) ENGINE=InnoDB;

CREATE TABLE productos (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE,
  nombre VARCHAR(200) NOT NULL,
  categoria_id BIGINT NOT NULL,
  precio INT NOT NULL,
  precio_oferta INT NULL,
  stock INT NOT NULL,
  stock_critico INT NOT NULL,
  activo BIT(1) NOT NULL,
  imagen VARCHAR(1000),
  descripcion VARCHAR(2000),
  CONSTRAINT fk_producto_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
) ENGINE=InnoDB;

CREATE TABLE usuarios (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(255),
  apellidos VARCHAR(255),
  email VARCHAR(255) NOT NULL UNIQUE,
  clave VARCHAR(255) NOT NULL,
  rol VARCHAR(10) NOT NULL,
  activo BIT(1) NOT NULL,
  telefono VARCHAR(255),
  fecha_registro DATE,
  calle VARCHAR(255), departamento VARCHAR(255), region VARCHAR(255), comuna VARCHAR(255), indicaciones VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE ordenes (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(255), codigo VARCHAR(255),
  fecha DATETIME(6),
  usuario_id BIGINT NULL,
  estado VARCHAR(255),
  nombre VARCHAR(255), apellidos VARCHAR(255), email VARCHAR(255),
  calle VARCHAR(255), departamento VARCHAR(255), region VARCHAR(255), comuna VARCHAR(255), indicaciones VARCHAR(255),
  entrega VARCHAR(255),
  costo_envio INT NOT NULL,
  metodo_pago VARCHAR(255),
  motivo VARCHAR(255),
  total INT NOT NULL
) ENGINE=InnoDB;

CREATE TABLE orden_items (
  orden_id BIGINT NOT NULL,
  producto_id BIGINT, nombre VARCHAR(255), precio INT NOT NULL, cantidad INT NOT NULL, imagen VARCHAR(1000),
  CONSTRAINT fk_item_orden FOREIGN KEY (orden_id) REFERENCES ordenes(id)
) ENGINE=InnoDB;

CREATE TABLE carritos (
  id BIGINT NOT NULL PRIMARY KEY
) ENGINE=InnoDB;

CREATE TABLE carrito_items (
  carrito_id BIGINT NOT NULL,
  producto_id BIGINT, cantidad INT NOT NULL,
  CONSTRAINT fk_item_carrito FOREIGN KEY (carrito_id) REFERENCES carritos(id)
) ENGINE=InnoDB;

CREATE TABLE mensajes (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255), email VARCHAR(255), asunto VARCHAR(255),
  mensaje VARCHAR(2000),
  fecha DATETIME(6),
  leido BIT(1) NOT NULL
) ENGINE=InnoDB;

INSERT INTO categorias (id, nombre, descripcion, limite_por_producto, imagen) VALUES
  (1, 'Consolas', 'Consolas de última generación y clásicas.', 2, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/4/9/49488724159340.jpeg'),
  (2, 'PlayStation 5', 'Juegos físicos para PS5.', 3, 'https://media.falabella.com/falabellaCL/16570989_2/w=1200,h=1400,fit=cover'),
  (3, 'PlayStation 4', 'Juegos físicos para PS4.', 3, 'https://http2.mlstatic.com/D_NQ_NP_718660-MLA99509627130_112025-O.webp'),
  (4, 'Nintendo Switch 2', 'Lo nuevo de Nintendo.', 3, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/0/4/0454969054538.jpeg'),
  (5, 'Nintendo Switch', 'Clásicos y exclusivos de Switch.', 3, 'https://http2.mlstatic.com/D_NQ_NP_902828-MLA99452754962_112025-O.webp'),
  (6, 'Xbox One', 'Juegos para Xbox One.', 3, 'https://media.falabella.com/falabellaCL/112637354_01/w=800,h=800,fit=pad'),
  (7, 'Xbox Series S/X', 'Juegos para la nueva generación Xbox.', 3, 'https://http2.mlstatic.com/D_NQ_NP_828922-CBT91089005957_082025-O.webp');

INSERT INTO productos (id, codigo, nombre, categoria_id, precio, precio_oferta, stock, stock_critico, activo, imagen, descripcion) VALUES
  (1, 'PS-001', 'PlayStation 5 Slim', 1, 749990, NULL, 5, 2, 1, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/4/9/49488724159340.jpeg', 'Consola PlayStation 5 Slim con lector de discos, SSD de 1 TB y control DualSense.'),
  (2, 'XB-001', 'Xbox Series X', 1, 669990, NULL, 6, 2, 1, 'https://i5.walmartimages.com/seo/Microsoft-Xbox-Series-X-1TB-SSD-Gaming-Console_7731b7a3-2b2c-4cdd-b79a-56958896fc7c.7579fef99ebf8da06c02e6a2ecb62f4f.jpeg', 'La Xbox más potente: 4K a 120 FPS, SSD de 1 TB y retrocompatibilidad.'),
  (3, 'PS-002', 'PlayStation 4 Slim 1 TB', 1, 329990, 279990, 4, 2, 1, 'https://assets.pcfactory.cl/public/foto/31328/2_500.jpg', 'PlayStation 4 Slim 1 TB, producto original y sellado con garantía ZonaRatona.'),
  (4, 'XB-002', 'Xbox One', 1, 199990, 169990, 2, 2, 1, 'https://assets.pcfactory.cl/public/foto/27096/1_500.jpg', 'Xbox One, producto original y sellado con garantía ZonaRatona.'),
  (5, 'NS-001', 'Nintendo Switch', 1, 299990, NULL, 5, 2, 1, 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcS5Mp6R1QkKQu2T3vpjAKv5_8j4zk8NQUJ_NG2i0j_qPVX-LVTByKnIaT-lCz0HccrWku744lTJk6QgkCyY-nLa-VuhSXb4YmdolzVhjk1N2xboDpOOGbWfiXA', 'Nintendo Switch, producto original y sellado con garantía ZonaRatona.'),
  (6, 'NS2-001', 'Nintendo Switch 2', 1, 629990, NULL, 4, 2, 1, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/1/_/1_1745414561000.jpg', 'La nueva Nintendo Switch 2, pantalla de 7,9" y Joy-Con 2 magnéticos.'),
  (7, 'PS5-001', 'Astro Bot', 2, 69990, NULL, 0, 3, 1, 'https://i5.walmartimages.cl/asr/3613f1ca-5850-4706-81a1-2a2ae64556d6.a611ee2af1d1b79dea0072e6d2082036.jpeg?odnHeight=612&odnWidth=612&odnBg=FFFFFF', 'Astro Bot, producto original y sellado con garantía ZonaRatona.'),
  (8, 'PS5-002', 'Stellar Blade', 2, 69990, NULL, 9, 3, 1, 'https://clsonyb2c.vtexassets.com/arquivos/ids/463769/ps5-STELLAR-BLADE-packshot-2.jpg?v=638948488303730000', 'Stellar Blade, producto original y sellado con garantía ZonaRatona.'),
  (9, 'PS5-003', 'Death Stranding 2: On the Beach', 2, 79990, NULL, 9, 3, 1, 'https://clsonyb2c.vtexassets.com/arquivos/ids/467668/PS5-Death-Stranding-2-2.jpg?v=638859136791230000', 'Death Stranding 2: On the Beach, producto original y sellado con garantía ZonaRatona.'),
  (10, 'PS5-004', 'God of War Ragnarok', 2, 59990, 44990, 14, 3, 1, 'https://media.falabella.com/falabellaCL/16570989_2/w=1200,h=1400,fit=cover', 'God of War Ragnarok, producto original y sellado con garantía ZonaRatona.'),
  (11, 'PS5-005', 'Final Fantasy VII Rebirth', 2, 69990, NULL, 11, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_644247-MLA92112450946_092025-O-final-fantasy-vii-rebirth-ps5-fisico.webp', 'Final Fantasy VII Rebirth, producto original y sellado con garantía ZonaRatona.'),
  (12, 'PS4-001', 'Resident Evil 4', 3, 39990, NULL, 9, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_718660-MLA99509627130_112025-O.webp', 'Resident Evil 4, producto original y sellado con garantía ZonaRatona.'),
  (13, 'PS4-002', 'Persona 5 Royal', 3, 29990, 22990, 7, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_827924-MLA112166427728_062026-O.webp', 'Persona 5 Royal, producto original y sellado con garantía ZonaRatona.'),
  (14, 'PS4-003', 'The Witcher 3: Wild Hunt', 3, 29990, 19990, 12, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_634099-MLA99944984211_112025-O.webp', 'The Witcher 3: Wild Hunt, producto original y sellado con garantía ZonaRatona.'),
  (15, 'PS4-004', 'God of War', 3, 39990, 24990, 6, 3, 1, 'https://http2.mlstatic.com/D_Q_NP_2X_806222-MLA100000148187_112025-P.webp', 'God of War, producto original y sellado con garantía ZonaRatona.'),
  (16, 'PS4-005', 'Sekiro: Shadows Die Twice', 3, 44990, NULL, 5, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_783138-CBT112456917803_052026-O.webp', 'Sekiro: Shadows Die Twice, producto original y sellado con garantía ZonaRatona.'),
  (17, 'NS2-002', 'Mario Kart World', 4, 89990, NULL, 9, 3, 1, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/0/4/0454969054538.jpeg', 'Mario Kart World, producto original y sellado con garantía ZonaRatona.'),
  (18, 'NS2-003', 'Donkey Kong Bananza', 4, 72990, NULL, 0, 3, 1, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/0/4/045496905576-00.jpg', 'Donkey Kong Bananza, producto original y sellado con garantía ZonaRatona.'),
  (19, 'NS2-004', 'Cyberpunk 2077: Ultimate Edition', 4, 69990, NULL, 6, 3, 1, 'https://media.falabella.com/falabellaCL/144628795_01/w=1004,h=1500,fit=pad', 'Cyberpunk 2077: Ultimate Edition, producto original y sellado con garantía ZonaRatona.'),
  (20, 'NS2-005', 'Hogwarts Legacy - Switch 2 Edition', 4, 59990, NULL, 8, 3, 1, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRj73At05bYckHuJCOoeRidVqwdMEDRsfzwBa_ipNUWsn747TC9vIU6oeg&s=10', 'Hogwarts Legacy - Switch 2 Edition, producto original y sellado con garantía ZonaRatona.'),
  (21, 'NS2-006', 'The Legend of Zelda: Breath of the Wild - Switch 2 Edition', 4, 89990, NULL, 7, 3, 1, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/0/4/0454969057746.jpeg', 'The Legend of Zelda: Breath of the Wild - Switch 2 Edition, producto original y sellado con garantía ZonaRatona.'),
  (22, 'NS-002', 'The Legend of Zelda: Tears of the Kingdom', 5, 69990, NULL, 9, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_902828-MLA99452754962_112025-O.webp', 'The Legend of Zelda: Tears of the Kingdom, producto original y sellado con garantía ZonaRatona.'),
  (23, 'NS-003', 'Super Mario Bros. Wonder', 5, 59990, NULL, 10, 3, 1, 'https://i5.walmartimages.cl/asr/8d62e5f6-3f4b-42e3-baf6-1373f7382f58.717214b0c3bcaee35c73da7123666b86.jpeg?odnHeight=612&odnWidth=612&odnBg=FFFFFF', 'Super Mario Bros. Wonder, producto original y sellado con garantía ZonaRatona.'),
  (24, 'NS-004', 'Metroid Prime Remastered', 5, 54990, NULL, 2, 3, 1, 'https://rimage.ripley.cl/home.ripley/Attachment/MKP/4354/MPM10003087066/full_image-1', 'Metroid Prime Remastered, producto original y sellado con garantía ZonaRatona.'),
  (25, 'NS-005', 'Xenoblade Chronicles 3', 5, 59990, NULL, 6, 3, 1, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmHy9dYZ1j2C8Zppay886EQ-clV-CIsf-bULI-H-P9rSjxxtX1Ni7nLpw&s=10', 'Xenoblade Chronicles 3, producto original y sellado con garantía ZonaRatona.'),
  (26, 'NS-006', 'Luigi''s Mansion 3', 5, 59990, NULL, 8, 3, 1, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6X1GX6pSiORoPEnf_0GXLp7E6P2DqAJgldB_qVBZf0Z7xrBBTupJXRQw_&s=10', 'Luigi''s Mansion 3, producto original y sellado con garantía ZonaRatona.'),
  (27, 'XB1-001', 'Red Dead Redemption 2', 6, 29990, 19990, 9, 3, 1, 'https://media.falabella.com/falabellaCL/112637354_01/w=800,h=800,fit=pad', 'Red Dead Redemption 2, producto original y sellado con garantía ZonaRatona.'),
  (28, 'XB1-002', 'Resident Evil 2', 6, 29990, NULL, 7, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_913835-MLA99930564331_112025-O.webp', 'Resident Evil 2, producto original y sellado con garantía ZonaRatona.'),
  (29, 'XB1-003', 'Middle-earth: Shadow of War', 6, 24990, 14990, 8, 3, 1, 'https://cashatmaxx.co.uk/cdn/shop/files/Untitled_8689858a-5073-42d3-8d4b-74d01cdb1c0c.png?v=1725979691', 'Middle-earth: Shadow of War, producto original y sellado con garantía ZonaRatona.'),
  (30, 'XB1-004', 'Killer Instinct: Definitive Edition', 6, 29990, NULL, 1, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_669530-MLC31878814679_082019-O.webp', 'Killer Instinct: Definitive Edition, producto original y sellado con garantía ZonaRatona.'),
  (31, 'XB1-005', 'Quantum Break', 6, 19990, 9990, 6, 3, 1, 'https://images.kabum.com.br/produtos/fotos/sync_mirakl/390593/xlarge/Game-Microsoft-Xbox-One-Quantum-Break_1738690341.jpg', 'Quantum Break, producto original y sellado con garantía ZonaRatona.'),
  (32, 'XBS-001', 'Indiana Jones and the Great Circle', 7, 69990, NULL, 9, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_786133-CBT113311906107_062026-O.webp', 'Indiana Jones and the Great Circle, producto original y sellado con garantía ZonaRatona.'),
  (33, 'XBS-002', 'Starfield', 7, 59990, 39990, 7, 3, 1, 'https://i5.walmartimages.cl/asr/444d8232-2b3f-48a8-b765-4bedc88cedd6.2f06d0ade5c1a76ebfc92d350b00c496.jpeg', 'Starfield, producto original y sellado con garantía ZonaRatona.'),
  (34, 'XBS-003', 'Alan Wake 2', 7, 59990, NULL, 8, 3, 1, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqZ8-yBCcy-vofvdae5BdNvYHQ6M9zmX9T8jYwNuNqMw&s=10', 'Alan Wake 2, producto original y sellado con garantía ZonaRatona.'),
  (35, 'XBS-004', 'Forza Motorsport', 7, 49990, NULL, 6, 3, 1, 'https://media.spdigital.cl/thumbnails/products/ed7kdhfu_77ce63a0_thumbnail_4096.png', 'Forza Motorsport, producto original y sellado con garantía ZonaRatona.'),
  (36, 'XBS-005', 'DOOM: The Dark Ages', 7, 69990, NULL, 10, 3, 1, 'https://http2.mlstatic.com/D_NQ_NP_828922-CBT91089005957_082025-O.webp', 'DOOM: The Dark Ages, producto original y sellado con garantía ZonaRatona.');

INSERT INTO usuarios (id, usuario, nombre, apellidos, email, clave, rol, activo, telefono, fecha_registro, calle, departamento, region, comuna, indicaciones) VALUES
  (1, 'admin', 'Fabian', 'Grez', 'fabian@correo.cl', '$2a$10$qrGD42VCDtUCOSSdaacvIOAhCYsvMY7WlvWfldVS3nePnsMLiidvS', 'admin', 1, '+56911111111', '2026-03-01', 'Av. Providencia 1234', '', 'Región Metropolitana de Santiago', 'Providencia', ''),
  (2, 'lvial', 'Lucas', 'Gajardo', 'lucas@correo.cl', '$2a$10$8s.DDiJ0XYT33hJlHXTPsuCdQ7AMijhfjzvYaTRM1pl.UINIgIoH2', 'user', 1, '+56922222222', '2026-05-14', 'Los Crisantemos 450, Edificio Norte', 'Depto 603', 'Región Metropolitana de Santiago', 'Cerrillos', 'Dejar con el conserje.'),
  (3, 'cmunoz', 'Camila', 'Muñoz', 'camila@correo.cl', '$2a$10$rFIn4CHzxucyX70KFCtsXuM3Qxcod.N0mkiguLMprcRYT62U22LsW', 'user', 1, '+56933333333', '2026-10-20', 'Calle Valparaíso 980', '', 'Región de Valparaíso', 'Viña del Mar', ''),
  (4, 'jperez', 'Juan', 'Pérez', 'juan@correo.cl', '$2a$10$ywQz1uPpa.HLYMXxXlDyPeP.5Ba7cnbE1FYKkNyrzPZdyg5a4Bc8O', 'user', 0, '', '2026-07-02', '', '', '', '', ''),
  (5, 'Maxchan', 'Maxi', 'Chandía', 'max_chandia@gmail.com', '$2a$10$fKnbhcF8mrqXr1FhOS18/egHMXq08DXSOeWrZSWqVJ5dToP.GoWdC', 'user', 1, '+56969696969', '2026-11-07', 'Avenida Mi Corazon 69', '', 'Región Metropolitana de Santiago', 'Lo Espejo', '');

INSERT INTO ordenes (id, numero, codigo, fecha, usuario_id, estado, nombre, apellidos, email, calle, departamento, region, comuna, indicaciones, entrega, costo_envio, metodo_pago, motivo, total) VALUES
  (1, '20260915001', 'ORDER00001', '2026-09-15 14:20:00', 2, 'pagada', 'Lucas', 'Gajardo', 'lucas@correo.cl', 'Los Crisantemos 450, Edificio Norte', 'Depto 603', 'Región Metropolitana de Santiago', 'Cerrillos', '', 'domicilio', 3990, 'Tarjeta terminada en 4242', '', 123960),
  (2, '20261002002', 'ORDER00002', '2026-10-02 18:05:00', 3, 'pagada', 'Camila', 'Muñoz', 'camila@correo.cl', 'Calle Valparaíso 980', '', 'Región de Valparaíso', 'Viña del Mar', '', 'domicilio', 3990, 'Tarjeta terminada en 1111', '', 723970),
  (3, '20261021003', 'ORDER00003', '2026-10-21 12:40:00', NULL, 'rechazada', 'Pedro', 'Soto', 'pedro@example.com', 'Av. Matta 300', '', 'Región Metropolitana de Santiago', 'Santiago', '', 'retiro', 0, 'Tarjeta terminada en 0002', 'Tarjeta rechazada por el banco emisor.', 749990),
  (4, '20261103004', 'ORDER00004', '2026-11-03 21:10:00', 2, 'pagada', 'Lucas', 'Gajardo', 'lucas@correo.cl', 'Los Crisantemos 450, Edificio Norte', 'Depto 603', 'Región Metropolitana de Santiago', 'Cerrillos', '', 'retiro', 0, 'Tarjeta terminada en 4242', '', 89980),
  (5, '20261107005', 'ORDER00005', '2026-11-07 22:24:48', 5, 'pagada', 'Maxi', 'Chandía', 'max_chandia@gmail.com', 'Avenida Mi Corazon 69', '', 'Región Metropolitana de Santiago', 'Lo Espejo', 'Entre Tongoy y Los Vilos', 'domicilio', 3990, 'Tarjeta terminada en 4242', '', 633980);

INSERT INTO orden_items (orden_id, producto_id, nombre, precio, cantidad, imagen) VALUES
  (1, 10, 'God of War Ragnarok', 59990, 1, 'https://media.falabella.com/falabellaCL/16570989_2/w=1200,h=1400,fit=cover'),
  (1, 14, 'The Witcher 3: Wild Hunt', 29990, 2, 'https://http2.mlstatic.com/D_NQ_NP_634099-MLA99944984211_112025-O.webp'),
  (2, 6, 'Nintendo Switch 2', 629990, 1, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/1/_/1_1745414561000.jpg'),
  (2, 17, 'Mario Kart World', 89990, 1, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/0/4/0454969054538.jpeg'),
  (3, 1, 'PlayStation 5 Slim', 749990, 1, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/4/9/49488724159340.jpeg'),
  (4, 32, 'Indiana Jones and the Great Circle', 69990, 1, 'https://http2.mlstatic.com/D_NQ_NP_786133-CBT113311906107_062026-O.webp'),
  (4, 27, 'Red Dead Redemption 2', 19990, 1, 'https://media.falabella.com/falabellaCL/112637354_01/w=800,h=800,fit=pad'),
  (5, 6, 'Nintendo Switch 2', 629990, 1, 'https://www.weplay.cl/pub/media/catalog/product/cache/3f1b140c3c9f36fbf6b01dffb521c246/1/_/1_1745414561000.jpg');

INSERT INTO carritos (id) VALUES
  (5),
  (1);

INSERT INTO carrito_items (carrito_id, producto_id, cantidad) VALUES
  (5, 6, 1);
