-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: claveon
-- ------------------------------------------------------
-- Server version	8.4.8

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `telefone` varchar(20) DEFAULT NULL,
  `senha` varchar(255) NOT NULL,
  `data_cadastro` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Ana Clara Silva','ana.silva@email.com','11987654321','12345678','2026-11-13 14:12:29'),(2,'Bruno Martins','bruno.martins@email.com','11987654322','12345678','2026-11-13 14:12:29'),(3,'Carolina Oliveira','carolina.oliveira@email.com','11987654323','12345678','2026-11-13 14:12:29'),(4,'Daniel Santos','daniel.santos@email.com','11987654324','12345678','2026-11-13 14:12:29'),(5,'Eduarda Costa','eduarda.costa@email.com','11987654325','12345678','2026-11-13 14:12:29'),(6,'Felipe Almeida','felipe.almeida@email.com','11987654326','12345678','2026-11-13 14:12:29'),(7,'Gabriela Souza','gabriela.souza@email.com','11987654327','12345678','2026-11-13 14:12:29'),(8,'Henrique Lima','henrique.lima@email.com','11987654328','12345678','2026-11-13 14:12:29'),(9,'Isabela Ferreira','isabela.ferreira@email.com','11987654329','12345678','2026-11-13 14:12:29'),(10,'Joao Pedro Rocha','joao.rocha@email.com','11987654330','12345678','2026-11-13 14:12:29'),(11,'Larissa Mendes','larissa.mendes@email.com','11987654331','12345678','2026-11-13 14:12:29'),(12,'Matheus Ribeiro','matheus.ribeiro@email.com','11987654332','12345678','2026-11-13 14:12:29'),(13,'Natalia Gomes','natalia.gomes@email.com','11987654333','12345678','2026-11-13 14:12:29'),(14,'Pedro Henrique','pedro.henrique@email.com','11987654334','12345678','2026-11-13 14:12:29'),(15,'Sofia Rodrigues','sofia.rodrigues@email.com','11987654335','12345678','2026-11-13 14:12:29'),(16,'Miguel Rodrigues de Almeida','miguelcleytonbru@gmail.com','11973063337','$2b$10$lZ3a1rpb5hWU4wDz9VqopuTTdElrTWA3403AC.dnKF6xMuo6d.lZq','2026-11-13 14:37:53');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-13 14:43:01
