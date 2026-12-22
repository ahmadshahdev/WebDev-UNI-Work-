-- 1. USERS (10 rows: 1 admin, 9 students)
INSERT INTO users (full_name, email, phone, role) VALUES
('Syed Ahmad Shah', 'ahmad.shah@kust.edu.pk', '0300-1122334', 'admin'),
('Ali Khan', 'ali.khan@kust.edu.pk', '0311-2233445', 'student'),
('Sara Ahmed', 'sara.ahmed@kust.edu.pk', '0333-3344556', 'student'),
('Usman Tariq', 'usman.tariq@kust.edu.pk', '0301-4455667', 'student'),
('Hira Malik', 'hira.malik@kust.edu.pk', '0321-5566778', 'student'),
('Bilal Afridi', 'bilal.afridi@kust.edu.pk', '0345-6677889', 'student'),
('Ayesha Noor', 'ayesha.noor@kust.edu.pk', '0302-7788990', 'student'),
('Hamza Khattak', 'hamza.khattak@kust.edu.pk', '0312-8899001', 'student'),
('Zainab Bibi', 'zainab.bibi@kust.edu.pk', '0334-9900112', 'student'),
('Omar Farooq', 'omar.farooq@kust.edu.pk', '0346-1011121', 'student');

-- 2. CATEGORIES (10 rows)
INSERT INTO categories (name) VALUES
('ID Cards'),
('Electronics'),
('Keys & Wallets'),
('Books & Notes'),
('Accessories'),
('Bags & Backpacks'),
('Chargers & Cables'),
('Lab Equipment'),
('Water Bottles'),
('Clothing');

-- 3. ITEMS (10 rows: mix of lost/found and open/claimed/returned)
INSERT INTO items (user_id, category_id, title, description, item_type, location, event_date, status) VALUES
(2, 2, 'Black Casio Scientific Calculator', 'Found on the back desk of Room 204 after the CS241 lecture.', 'found', 'Institute of Computing, Room 204', '2026-12-20', 'claimed'),
(3, 1, 'BSCS Student ID Card', 'Lost somewhere between the main cafeteria and the central library.', 'lost', 'Main Cafeteria / Library', '2026-12-19', 'open'),
(4, 3, 'Honda 125 Bike Keychain', 'Silver keyring with two keys and a blue leather tag.', 'found', 'Main Parking Lot', '2026-12-18', 'returned'),
(5, 4, 'Database Systems Lab Manual', 'Spiral-bound manual with handwritten ER diagram notes inside.', 'lost', 'IoC Lab 2', '2026-12-17', 'open'),
(6, 7, '65W Type-C Laptop Charger', 'Black Dell charger left plugged in near the window seat.', 'found', 'Central Library, 1st Floor', '2026-12-16', 'claimed'),
(7, 5, 'Matte Black Spectacles', 'Left inside a grey hard case after the morning seminar.', 'found', 'Main Auditorium', '2026-12-15', 'open'),
(8, 6, 'Navy Blue Backpack', 'Contains two notebooks and a pencil pouch. Lost near the shuttle stop.', 'lost', 'University Shuttle Stop', '2026-12-14', 'open'),
(9, 9, 'Steel Insulated Water Bottle', 'Dark green 750ml bottle with a small dent near the base.', 'found', 'Sports Complex Bleachers', '2026-12-13', 'returned'),
(10, 10, 'Grey Zip-Up Hoodie', 'Size Medium, left on a chair outside the administration block.', 'lost', 'Admin Block Lawn', '2026-12-12', 'open'),
(2, 8, 'Arduino Uno Starter Kit', 'Small transparent box containing an Arduino board and jumper wires.', 'found', 'Electronics Lab 1', '2026-12-11', 'claimed');

-- 4. CLAIMS (10 rows: all unique item_id + claimant_id pairs)
INSERT INTO claims (item_id, claimant_id, proof_description, status, created_at) VALUES
(1, 3, 'It has a scratch on the back cover and my initials written inside the lid.', 'pending', '2026-12-20 14:30:00'),
(1, 4, 'Model is fx-991EX with a faded equals button.', 'rejected', '2026-12-20 16:10:00'),
(2, 2, 'I think I saw this card near the photocopy shop desk.', 'pending', '2026-12-19 15:00:00'),
(3, 6, 'The blue leather tag has the number 42 stamped on the back.', 'approved', '2026-12-18 17:45:00'),
(5, 7, 'The cable has a tiny piece of white tape wrapped near the Type-C connector.', 'pending', '2026-12-16 18:20:00'),
(5, 8, 'Missing the velcro strap and has a scuff on the power brick.', 'rejected', '2026-12-17 09:15:00'),
(6, 5, 'The glasses have a blue-light filter coating and a microfiber cloth inside.', 'pending', '2026-12-15 16:40:00'),
(8, 10, 'The cap has a black silicone loop and there is a small dent on the bottom.', 'approved', '2026-12-14 10:05:00'),
(10, 4, 'The kit is missing two red jumper wires and has a green LED still attached.', 'pending', '2026-12-12 11:30:00'),
(10, 9, 'Has my name written in faint marker on the underside of the box.', 'approved', '2026-12-12 13:50:00');