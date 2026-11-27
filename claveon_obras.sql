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
-- Table structure for table `obras`
--

DROP TABLE IF EXISTS `obras`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obras` (
  `id_obra` int NOT NULL AUTO_INCREMENT,
  `id_usuario` int DEFAULT NULL,
  `titulo` varchar(150) NOT NULL,
  `descricao` text,
  `imagem` varchar(255) NOT NULL,
  `data_cadastro` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_obra`),
  KEY `fk_obras_usuarios` (`id_usuario`),
  CONSTRAINT `fk_obras_usuarios` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obras`
--

LOCK TABLES `obras` WRITE;
/*!40000 ALTER TABLE `obras` DISABLE KEYS */;
INSERT INTO `obras` VALUES (1,1,'Harmonia das Cores','Obra ficticia que representa a relacao entre musica e pintura.','Imanges/obra01.jpg','2026-11-13 14:12:29'),(2,2,'Noite Estrelada','Paisagem artistica inspirada em noites iluminadas por estrelas.','Imanges/obra02.jpg','2026-11-13 14:12:29'),(3,3,'Melodia da Natureza','Representacao artistica de elementos naturais.','Imanges/obra03.jpg','2026-11-13 14:12:29'),(4,4,'O Musico','Pintura ficticia de um musico durante uma apresentacao.','Imanges/obra04.jpg','2026-11-13 14:12:29'),(5,5,'Cores do Outono','Obra que explora as cores e formas da estacao do outono.','Imanges/obra05.jpg','2026-11-13 14:12:29'),(6,6,'Paisagem Azul','Representacao de uma paisagem utilizando diferentes tons de azul.','Imanges/obra06.jpg','2026-11-13 14:12:29'),(7,7,'Ritmos Urbanos','Obra inspirada na vida cultural das grandes cidades.','Imanges/obra07.jpg','2026-11-13 14:12:29'),(8,8,'A Orquestra','Representacao artistica de musicos tocando em conjunto.','Imanges/obra08.jpg','2026-11-13 14:12:29'),(9,9,'Flores ao Vento','Pintura ficticia de flores em um campo aberto.','Imanges/obra09.jpg','2026-11-13 14:12:29'),(10,10,'Luz e Sombra','Obra que explora contrastes entre iluminacao e escuridao.','Imanges/obra10.jpg','2026-11-13 14:12:29'),(11,11,'Sonhos Coloridos','Composicao abstrata com diversas formas e cores.','Imanges/obra11.jpg','2026-11-13 14:12:29'),(12,12,'O Grande Concerto','Representacao de uma apresentacao musical.','Imanges/obra12.jpg','2026-11-13 14:12:29'),(13,13,'Mar em Movimento','Paisagem artistica inspirada no movimento das ondas.','Imanges/obra13.jpg','2026-11-13 14:12:29'),(14,14,'Expressao Musical','Obra abstrata inspirada em sons e instrumentos musicais.','Imanges/obra14.jpg','2026-11-13 14:12:29'),(15,15,'A Beleza da Arte','Composicao ficticia que representa a criatividade humana.','Imanges/obra15.jpg','2026-11-13 14:12:29'),(16,16,'Musica do Madruga','Musila dele','https://pt.dreamstime.com/photos-images/do-tuba-velha.html','2026-11-13 14:39:47');
/*!40000 ALTER TABLE `obras` ENABLE KEYS */;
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
