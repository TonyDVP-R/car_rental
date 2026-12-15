-- AutoRental Database Dump (MySQL 8.0)
-- Database: car_rental

SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS `car_rental` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `car_rental`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `k_car`;
CREATE TABLE `k_car` (
  `car_id` int NOT NULL AUTO_INCREMENT COMMENT 'ID машины',
  `brand` varchar(50) DEFAULT NULL,
  `model` varchar(50) DEFAULT NULL,
  `price_per_day` decimal(10,2) DEFAULT NULL,
  `year` int DEFAULT NULL,
  `mileage_km` int DEFAULT NULL,
  `license_plate` varchar(20) DEFAULT NULL,
  `photo_url` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`car_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `k_car` (`car_id`, `brand`, `model`, `price_per_day`, `year`, `mileage_km`, `license_plate`, `photo_url`) VALUES (1, 'Toyota', 'Camry 3.5', 1000.00, 2021, 64000, '01KG777ABC', NULL);
INSERT INTO `k_car` (`car_id`, `brand`, `model`, `price_per_day`, `year`, `mileage_km`, `license_plate`, `photo_url`) VALUES (2, 'BMW', 'X5', 2000.00, 2022, 48000, '01KG555BMW', NULL);
INSERT INTO `k_car` (`car_id`, `brand`, `model`, `price_per_day`, `year`, `mileage_km`, `license_plate`, `photo_url`) VALUES (3, 'Mercedes-Benz', 'E-Class', 2100.00, 2020, 82000, '01KG700BEN', NULL);
INSERT INTO `k_car` (`car_id`, `brand`, `model`, `price_per_day`, `year`, `mileage_km`, `license_plate`, `photo_url`) VALUES (4, 'Hyundai', 'Sonata', 2100.00, 2023, 25000, '01KG123HYU', NULL);
INSERT INTO `k_car` (`car_id`, `brand`, `model`, `price_per_day`, `year`, `mileage_km`, `license_plate`, `photo_url`) VALUES (5, 'Kia', 'K5', 1500.00, 2022, 51000, '01KG888KIA', NULL);

DROP TABLE IF EXISTS `k_client`;
CREATE TABLE `k_client` (
  `client_id` int NOT NULL AUTO_INCREMENT COMMENT 'id',
  `full_name` varchar(100) DEFAULT NULL COMMENT 'ФИО',
  `phone` varchar(13) DEFAULT NULL COMMENT 'Номер телефона',
  `data` date DEFAULT NULL,
  PRIMARY KEY (`client_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `k_client` (`client_id`, `full_name`, `phone`, `data`) VALUES (1, 'Турсунбаев Шавкат', '+996507187967', NULL);
INSERT INTO `k_client` (`client_id`, `full_name`, `phone`, `data`) VALUES (2, 'Хакимов Тимур', '+996706132629', NULL);
INSERT INTO `k_client` (`client_id`, `full_name`, `phone`, `data`) VALUES (3, 'Токтогулов Байымбет', '+996532522255', NULL);

DROP TABLE IF EXISTS `k_employees`;
CREATE TABLE `k_employees` (
  `id` int NOT NULL AUTO_INCREMENT,
  `full_name` varchar(70) DEFAULT NULL,
  `adress` varchar(100) DEFAULT NULL,
  `phone_number` varchar(13) DEFAULT NULL,
  `identification_number` bigint DEFAULT NULL,
  `experience_years` int DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `k_employees` (`id`, `full_name`, `adress`, `phone_number`, `identification_number`, `experience_years`) VALUES (1, 'Азамат Эркинов', 'г. Бишкек, ул. Киевская, 45', '+996555123456', 10405199000123, 0);
INSERT INTO `k_employees` (`id`, `full_name`, `adress`, `phone_number`, `identification_number`, `experience_years`) VALUES (2, 'Турсунов Бекболот Осмонович', 'г.Ош', '+996220323823', 22202200100514, 0);
INSERT INTO `k_employees` (`id`, `full_name`, `adress`, `phone_number`, `identification_number`, `experience_years`) VALUES (3, 'Зиякулов Анарбек Алмазбекович', 'г.Ош', '+996220323825', 2130320072342234, 4);

DROP TABLE IF EXISTS `k_service`;
CREATE TABLE `k_service` (
  `service_id` int NOT NULL AUTO_INCREMENT,
  `service_name` varchar(255) DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`service_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `k_service` (`service_id`, `service_name`, `price`) VALUES (1, 'Детское кресло', 300);
INSERT INTO `k_service` (`service_id`, `service_name`, `price`) VALUES (2, 'GPS-навигатор', 400);
INSERT INTO `k_service` (`service_id`, `service_name`, `price`) VALUES (3, 'Мойка машины', 500);

DROP TABLE IF EXISTS `k_order`;
CREATE TABLE `k_order` (
  `order_id` int NOT NULL AUTO_INCREMENT,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `k_client_client_id` int NOT NULL,
  `k_car_car_id` int NOT NULL,
  `total_price` decimal(10,2) DEFAULT NULL,
  `k_employees_employee_id` int DEFAULT NULL,
  PRIMARY KEY (`order_id`),
  KEY `fk_k_order_k_client_idx` (`k_client_client_id`),
  KEY `fk_k_order_k_car1_idx` (`k_car_car_id`),
  KEY `fk_order_employee` (`k_employees_employee_id`),
  CONSTRAINT `fk_k_order_k_car1` FOREIGN KEY (`k_car_car_id`) REFERENCES `k_car` (`car_id`),
  CONSTRAINT `fk_k_order_k_client` FOREIGN KEY (`k_client_client_id`) REFERENCES `k_client` (`client_id`),
  CONSTRAINT `fk_order_employee` FOREIGN KEY (`k_employees_employee_id`) REFERENCES `k_employees` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `k_order` (`order_id`, `start_date`, `end_date`, `k_client_client_id`, `k_car_car_id`, `total_price`, `k_employees_employee_id`) VALUES (2, '2026-10-18', '2026-10-19', 1, 1, 1000.00, NULL);
INSERT INTO `k_order` (`order_id`, `start_date`, `end_date`, `k_client_client_id`, `k_car_car_id`, `total_price`, `k_employees_employee_id`) VALUES (3, '2026-10-18', '2026-10-20', 2, 2, 4300.00, NULL);
INSERT INTO `k_order` (`order_id`, `start_date`, `end_date`, `k_client_client_id`, `k_car_car_id`, `total_price`, `k_employees_employee_id`) VALUES (4, '2026-10-18', '2026-10-19', 1, 3, 2600.00, NULL);
INSERT INTO `k_order` (`order_id`, `start_date`, `end_date`, `k_client_client_id`, `k_car_car_id`, `total_price`, `k_employees_employee_id`) VALUES (5, '2026-10-25', '2026-10-28', 1, 1, 3300.00, 1);
INSERT INTO `k_order` (`order_id`, `start_date`, `end_date`, `k_client_client_id`, `k_car_car_id`, `total_price`, `k_employees_employee_id`) VALUES (6, '2026-12-01', '2026-12-02', 1, 2, 2400.00, NULL);

DROP TABLE IF EXISTS `k_order_has_k_service`;
CREATE TABLE `k_order_has_k_service` (
  `k_order_order_id` int NOT NULL,
  `k_service_service_id` int NOT NULL,
  PRIMARY KEY (`k_order_order_id`,`k_service_service_id`),
  KEY `fk_k_order_has_k_service_k_service1_idx` (`k_service_service_id`),
  KEY `fk_k_order_has_k_service_k_order1_idx` (`k_order_order_id`),
  CONSTRAINT `fk_k_order_has_k_service_k_order1` FOREIGN KEY (`k_order_order_id`) REFERENCES `k_order` (`order_id`),
  CONSTRAINT `fk_k_order_has_k_service_k_service1` FOREIGN KEY (`k_service_service_id`) REFERENCES `k_service` (`service_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `k_order_has_k_service` (`k_order_order_id`, `k_service_service_id`) VALUES (3, 1);
INSERT INTO `k_order_has_k_service` (`k_order_order_id`, `k_service_service_id`) VALUES (5, 1);
INSERT INTO `k_order_has_k_service` (`k_order_order_id`, `k_service_service_id`) VALUES (6, 2);
INSERT INTO `k_order_has_k_service` (`k_order_order_id`, `k_service_service_id`) VALUES (4, 3);

SET FOREIGN_KEY_CHECKS = 1;
