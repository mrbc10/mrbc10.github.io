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
-- Table structure for table `contatos`
--

DROP TABLE IF EXISTS `contatos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contatos` (
  `id_contato` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `assunto` varchar(150) NOT NULL,
  `mensagem` text NOT NULL,
  `data_envio` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_contato`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contatos`
--

LOCK TABLES `contatos` WRITE;
/*!40000 ALTER TABLE `contatos` DISABLE KEYS */;
INSERT INTO `contatos` VALUES (1,'Ana Clara Silva','ana.silva@email.com','Duvida sobre instrumentos','Gostaria de saber como cadastrar um instrumento.','2026-11-13 14:12:29'),(2,'Bruno Martins','bruno.martins@email.com','Problema no cadastro','Estou com dificuldades para realizar meu cadastro.','2026-11-13 14:12:29'),(3,'Carolina Oliveira','carolina.oliveira@email.com','Sugestao','Sugiro adicionar mais modelos de violao ao catalogo.','2026-11-13 14:12:29'),(4,'Daniel Santos','daniel.santos@email.com','Duvida','Como posso visualizar os instrumentos cadastrados?','2026-11-13 14:12:29'),(5,'Eduarda Costa','eduarda.costa@email.com','Elogio','Gostei muito da organizacao do catalogo.','2026-11-13 14:12:29'),(6,'Felipe Almeida','felipe.almeida@email.com','Problema','Nao consegui carregar uma imagem de instrumento.','2026-11-13 14:12:29'),(7,'Gabriela Souza','gabriela.souza@email.com','Sugestao','Seria interessante adicionar filtros por categoria.','2026-11-13 14:12:29'),(8,'Henrique Lima','henrique.lima@email.com','Duvida','Como funciona a lista de favoritos?','2026-11-13 14:12:29'),(9,'Isabela Ferreira','isabela.ferreira@email.com','Elogio','O site possui um visual muito bonito.','2026-11-13 14:12:29'),(10,'Joao Pedro Rocha','joao.rocha@email.com','Cadastro','Gostaria de cadastrar um piano no catalogo.','2026-11-13 14:12:29'),(11,'Larissa Mendes','larissa.mendes@email.com','Sugestao','Sugiro adicionar mais informacoes sobre cada instrumento.','2026-11-13 14:12:29'),(12,'Matheus Ribeiro','matheus.ribeiro@email.com','Duvida','Como posso entrar em contato com outros usuarios?','2026-11-13 14:12:29'),(13,'Natalia Gomes','natalia.gomes@email.com','Problema','Encontrei um erro ao acessar o catalogo.','2026-11-13 14:12:29'),(14,'Pedro Henrique','pedro.henrique@email.com','Elogio','A plataforma e muito interessante para musicos.','2026-11-13 14:12:29'),(15,'Sofia Rodrigues','sofia.rodrigues@email.com','Sugestao','Gostaria de ver mais obras de arte na plataforma.','2026-11-13 14:12:29');
/*!40000 ALTER TABLE `contatos` ENABLE KEYS */;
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
