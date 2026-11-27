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
-- Table structure for table `instrumentos`
--

DROP TABLE IF EXISTS `instrumentos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `instrumentos` (
  `id_instrumento` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  `descricao` text,
  `imagem` varchar(255) DEFAULT NULL,
  `data_cadastro` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_instrumento`),
  KEY `fk_instrumentos_usuarios` (`id_usuario`),
  CONSTRAINT `fk_instrumentos_usuarios` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `instrumentos`
--

LOCK TABLES `instrumentos` WRITE;
/*!40000 ALTER TABLE `instrumentos` DISABLE KEYS */;
INSERT INTO `instrumentos` VALUES (1,1,'Violao Acustico','Violao de seis cordas utilizado em diversos estilos musicais.','Imanges/violao.jpg','2026-11-13 14:12:29'),(2,2,'Guitarra Eletrica','Instrumento de cordas utilizado principalmente no rock e blues.','Imanges/guitarra.jpg','2026-11-13 14:12:29'),(3,3,'Piano','Instrumento de teclas com ampla extensao musical.','Imanges/piano.jpg','2026-11-13 14:12:29'),(4,4,'Bateria','Conjunto de instrumentos de percussao utilizado em bandas.','Imanges/bateria.jpg','2026-11-13 14:12:29'),(5,5,'Flauta Transversal','Instrumento de sopro geralmente fabricado em metal.','Imanges/flauta.jpg','2026-11-13 14:12:29'),(6,6,'Saxofone','Instrumento de sopro muito utilizado no jazz.','Imanges/saxofone.jpg','2026-11-13 14:12:29'),(7,7,'Trompete','Instrumento de metal com sonoridade brilhante.','Imanges/trompete.jpg','2026-11-13 14:12:29'),(8,8,'Tuba','Instrumento de sopro de registro grave utilizado em bandas e orquestras.','Imanges/tuba.jpg','2026-11-13 14:12:29'),(9,9,'Violino','Instrumento de cordas friccionadas utilizado em orquestras.','Imanges/violino.jpg','2026-11-13 14:12:29'),(10,10,'Violoncelo','Instrumento de cordas com sonoridade grave e expressiva.','Imanges/violoncelo.jpg','2026-11-13 14:12:29'),(11,11,'Contrabaixo','Instrumento de cordas utilizado para marcar a linha grave.','Imanges/contrabaixo.jpg','2026-11-13 14:12:29'),(12,12,'Clarinete','Instrumento de sopro de madeira com palheta simples.','Imanges/clarinete.jpg','2026-11-13 14:12:29'),(13,13,'Trombone','Instrumento de metal que utiliza uma vara deslizante.','Imanges/trombone.jpg','2026-11-13 14:12:29'),(14,14,'Ukulele','Pequeno instrumento de cordas originario do Havai.','Imanges/ukulele.jpg','2026-11-13 14:12:29'),(15,15,'Acordeon','Instrumento de fole utilizado em diversos generos musicais.','Imanges/acordeon.jpg','2026-11-13 14:12:29'),(16,16,'Tuba do Madruga','É dele','https://pt.dreamstime.com/photos-images/do-tuba-velha.html','2026-11-13 14:39:04');
/*!40000 ALTER TABLE `instrumentos` ENABLE KEYS */;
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
